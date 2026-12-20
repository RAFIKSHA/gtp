import logging
import os
import secrets
from datetime import timedelta

from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import check_password, make_password
from django.core.mail import send_mail
from django.db import transaction
from django.utils import timezone
from rest_framework import exceptions, status
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from apps.academics.models import GatePaper
from apps.students.models import AccountLinkChallenge, GateSession, StudentProfile
from apps.students.serializers import StudentProfileSerializer
from apps.students.sso import (
    _sha256_hex,
    build_progress_summary,
    decrypt_secret_token,
    encrypt_secret_token,
    exchange_authorization_code,
    issue_gate_session,
    mask_email,
    refresh_central_oidc_token,
    resolve_or_challenge_oidc_identity,
    revoke_central_oidc_token,
    sync_linked_profile_identity,
    verify_oidc_id_token,
    verify_oidc_logout_token,
    verify_oidc_refresh_id_token,
)

User = get_user_model()
logger = logging.getLogger(__name__)


def _get_current_student_profile(request) -> StudentProfile:
    """
    Resolves the student's GATE profile.
    If authenticated, uses the authenticated user's profile.
    Otherwise uses an anonymous browser guest ID (X-Gate-Guest-Id) or default
    public student profile so no student login/signup is required.
    """
    if request.user and request.user.is_authenticated:
        if hasattr(request, "student_profile") and request.student_profile is not None:
            return request.user.student_profile if hasattr(request.user, "student_profile") else request.student_profile
        profile = StudentProfile.objects.filter(user=request.user).first()
        if profile:
            return profile

    guest_id = (request.headers.get("X-Gate-Guest-Id") or "").strip()
    if guest_id:
        safe_suffix = "".join(ch for ch in guest_id if ch.isalnum())[:16]
        if safe_suffix:
            username = f"guest_{safe_suffix}"
            user, _ = User.objects.get_or_create(
                username=username,
                defaults={
                    "email": f"{username}@guest.gate.codexpetra.com",
                    "first_name": "GATE",
                    "last_name": "Aspirant",
                },
            )
            if user.has_usable_password():
                user.set_unusable_password()
                user.save(update_fields=["password"])
            cs_paper = GatePaper.objects.filter(code="CS").first()
            profile, _ = StudentProfile.objects.get_or_create(
                user=user,
                defaults={
                    "full_name": "GATE Aspirant",
                    "email": user.email,
                    "target_gate_year": 2026,
                    "primary_paper": cs_paper,
                    "is_onboarded": True,
                },
            )
            return profile

    user, _ = User.objects.get_or_create(
        username="student_aspirant",
        defaults={
            "email": "student@codexpetra.com",
            "first_name": "GATE",
            "last_name": "Aspirant",
        },
    )
    cs_paper = GatePaper.objects.filter(code="CS").first()
    profile, _ = StudentProfile.objects.get_or_create(
        user=user,
        defaults={
            "full_name": "GATE Aspirant",
            "email": user.email,
            "target_gate_year": 2026,
            "primary_paper": cs_paper,
            "is_onboarded": True,
        },
    )
    return profile


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def oidc_exchange(request):
    """
    Exchanges an OIDC authorization code + PKCE verifier with CodexPetra Identity Provider,
    verifies the RS256 id_token + nonce, and returns GATE session tokens or a linking challenge.
    """
    code = (request.data.get("code") or "").strip()
    code_verifier = (request.data.get("code_verifier") or "").strip()
    nonce = (request.data.get("nonce") or "").strip()
    redirect_uri = (request.data.get("redirect_uri") or "").strip()

    if not code or not code_verifier or not nonce or not redirect_uri:
        return Response(
            {"error": "Missing OIDC exchange parameters."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        token_payload = exchange_authorization_code(code, code_verifier, redirect_uri)
        id_token = token_payload.get("id_token") or ""
        central_refresh = token_payload.get("refresh_token") or ""
        claims = verify_oidc_id_token(id_token, nonce)
        result = resolve_or_challenge_oidc_identity(claims, central_refresh)
    except PermissionError as exc:
        return Response({"error": str(exc)}, status=status.HTTP_403_FORBIDDEN)
    except Exception as exc:
        logger.warning("OIDC exchange failed: %s", exc)
        return Response(
            {"error": f"Authentication verification failed: {exc}"},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    if result["status"] == "unverified_central_email":
        return Response(result, status=status.HTTP_403_FORBIDDEN)

    if result["status"] == "link_required":
        return Response(result, status=status.HTTP_200_OK)

    profile = result["profile"]
    tokens = result["tokens"]
    return Response(
        {
            "status": "authenticated",
            "next_step": result["next_step"],
            "access_token": tokens["access_token"],
            "refresh_token": tokens["refresh_token"],
            "expires_in": tokens["expires_in"],
            "user": StudentProfileSerializer(profile).data,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def auth_refresh(request):
    """
    Rotates the GATE refresh token after verifying with CodexPetra that the central
    account and OIDC session remain active and unrevoked.
    """
    raw_refresh = (request.data.get("refresh_token") or "").strip()
    if not raw_refresh:
        return Response({"error": "refresh_token is required."}, status=status.HTTP_400_BAD_REQUEST)

    session = (
        GateSession.objects.select_related("student", "student__user")
        .filter(gate_refresh_token_hash=_sha256_hex(raw_refresh))
        .first()
    )
    if not session or not session.is_active():
        return Response({"error": "Session expired or revoked."}, status=status.HTTP_401_UNAUTHORIZED)

    profile = session.student
    if profile.account_status != "active" or not profile.user.is_active:
        session.revoked_at = timezone.now()
        session.save(update_fields=["revoked_at"])
        return Response({"error": "Account is inactive."}, status=status.HTTP_401_UNAUTHORIZED)

    try:
        central_refresh = decrypt_secret_token(session.central_refresh_token_enc)
        if not central_refresh:
            raise ValueError("Missing central refresh token.")
        token_payload = refresh_central_oidc_token(central_refresh)
        id_token = token_payload.get("id_token") or ""
        new_central_refresh = token_payload.get("refresh_token") or central_refresh
        claims = verify_oidc_refresh_id_token(id_token)
        if str(claims.get("sub")) != str(session.central_user_id):
            raise ValueError("Central subject mismatch.")
        account_status = claims.get("account_status", "active")
        if account_status != "active":
            raise ValueError("Central account disabled.")
        sync_linked_profile_identity(
            profile,
            (claims.get("email") or "").strip().lower(),
            (claims.get("name") or "").strip(),
            claims.get("role", "student"),
            account_status,
        )
    except Exception as exc:
        session.revoked_at = timezone.now()
        session.save(update_fields=["revoked_at"])
        return Response({"error": f"Central session invalidated: {exc}"}, status=status.HTTP_401_UNAUTHORIZED)

    # Rotate GATE refresh token
    from apps.students.sso import mint_gate_access_token

    new_gate_refresh = secrets.token_urlsafe(48)
    session.gate_refresh_token_hash = _sha256_hex(new_gate_refresh)
    session.central_refresh_token_enc = encrypt_secret_token(new_central_refresh)
    session.expires_at = timezone.now() + timedelta(days=7)
    session.save(update_fields=["gate_refresh_token_hash", "central_refresh_token_enc", "expires_at", "last_seen_at"])

    access_token = mint_gate_access_token(profile, session.central_user_id, session.id)
    return Response(
        {
            "access_token": access_token,
            "refresh_token": new_gate_refresh,
            "expires_in": 900,
            "user": StudentProfileSerializer(profile).data,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def auth_logout(request):
    """
    Revokes the GATE session and central OIDC refresh token.
    """
    session = getattr(request, "gate_session", None)
    if not session:
        raw_refresh = (request.data.get("refresh_token") or "").strip()
        if raw_refresh:
            session = GateSession.objects.filter(
                gate_refresh_token_hash=_sha256_hex(raw_refresh),
                revoked_at__isnull=True,
            ).first()

    if session and session.revoked_at is None:
        session.revoked_at = timezone.now()
        session.save(update_fields=["revoked_at"])
        try:
            central_refresh = decrypt_secret_token(session.central_refresh_token_enc)
            revoke_central_oidc_token(central_refresh)
        except Exception:
            pass

    return Response({"logged_out": True}, status=status.HTTP_200_OK)


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def oidc_backchannel_logout(request):
    """
    Receives signed OIDC Back-Channel Logout tokens from CodexPetra and revokes all
    active GATE sessions for the central user ID.
    """
    logout_token = (request.data.get("logout_token") or "").strip()
    if not logout_token:
        return Response({"error": "logout_token is required."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        claims = verify_oidc_logout_token(logout_token)
        sub = claims["sub"]
    except Exception as exc:
        return Response({"error": f"Invalid logout_token: {exc}"}, status=status.HTTP_400_BAD_REQUEST)

    updated = GateSession.objects.filter(
        central_user_id=sub,
        revoked_at__isnull=True,
    ).update(revoked_at=timezone.now())
    return Response({"revoked": True, "sessions_revoked": updated}, status=status.HTTP_200_OK)


@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def link_challenge_detail(request, challenge_id):
    challenge = (
        AccountLinkChallenge.objects.select_related("target_profile")
        .filter(id=challenge_id, verified_at__isnull=True)
        .first()
    )
    if not challenge or challenge.is_expired() or not challenge.target_profile:
        return Response({"error": "Link challenge expired or not found."}, status=status.HTTP_404_NOT_FOUND)

    return Response(
        {
            "challenge_id": str(challenge.id),
            "target_email": mask_email(challenge.target_profile.email),
            "target_name": challenge.target_profile.full_name,
            "otp_sent": bool(challenge.otp_hash),
            "progress": build_progress_summary(challenge.target_profile),
        },
        status=status.HTTP_200_OK,
    )


def _send_link_otp_email(email: str, otp: str) -> None:
    subject = f"CodexPetra GATE Account Linking Code: {otp}"
    body = (
        f"Your verification code to link your existing GATE preparation profile to your "
        f"CodexPetra account is: {otp}\n\n"
        f"This code expires in 10 minutes. If you did not request this, please ignore this email."
    )
    send_mail(
        subject=subject,
        message=body,
        from_email=os.environ.get("DEFAULT_FROM_EMAIL", "noreply@codexpetra.com"),
        recipient_list=[email],
        fail_silently=False,
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def link_send_otp(request):
    """
    Sends a 6-digit ownership verification OTP to an unlinked legacy GATE profile's email.
    Supports either:
    - challenge_id from OIDC login email match, OR
    - authenticated new student entering an older legacy GATE email to link.
    """
    challenge_id = (request.data.get("challenge_id") or "").strip()
    legacy_email = (request.data.get("legacy_email") or "").strip().lower()

    if challenge_id:
        challenge = (
            AccountLinkChallenge.objects.select_related("target_profile")
            .filter(id=challenge_id, verified_at__isnull=True)
            .first()
        )
        if not challenge or challenge.is_expired() or not challenge.target_profile:
            return Response({"error": "Link challenge expired or not found."}, status=status.HTTP_404_NOT_FOUND)
    elif legacy_email and request.user and request.user.is_authenticated:
        current_profile = _get_current_student_profile(request)
        if not current_profile.central_user_id:
            return Response({"error": "Current session has no central identity."}, status=status.HTTP_400_BAD_REQUEST)
        target_profile = (
            StudentProfile.objects.select_related("user")
            .filter(central_user_id__isnull=True, email__iexact=legacy_email)
            .exclude(user__username="student_aspirant")
            .first()
        )
        if not target_profile:
            return Response(
                {"error": "No unlinked GATE profile found with that email address."},
                status=status.HTTP_404_NOT_FOUND,
            )
        session = getattr(request, "gate_session", None)
        challenge = AccountLinkChallenge.objects.create(
            central_user_id=current_profile.central_user_id,
            central_email=current_profile.email,
            central_name=current_profile.full_name,
            central_email_verified=True,
            central_role="admin" if request.user.is_staff else "student",
            central_sid=session.central_sid if session else "",
            central_refresh_token_enc=session.central_refresh_token_enc if session else "",
            target_profile=target_profile,
            expires_at=timezone.now() + timedelta(minutes=15),
        )
    else:
        return Response({"error": "challenge_id or authenticated legacy_email is required."}, status=status.HTTP_400_BAD_REQUEST)

    otp = f"{secrets.randbelow(900000) + 100000}"
    challenge.otp_hash = make_password(otp)
    challenge.attempts = 0
    challenge.expires_at = timezone.now() + timedelta(minutes=10)
    challenge.save(update_fields=["otp_hash", "attempts", "expires_at"])

    _send_link_otp_email(challenge.target_profile.email, otp)
    return Response(
        {
            "success": True,
            "challenge_id": str(challenge.id),
            "target_email": mask_email(challenge.target_profile.email),
            "progress": build_progress_summary(challenge.target_profile),
        },
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def link_confirm(request):
    """
    Verifies ownership OTP and safely binds the existing legacy GATE StudentProfile
    to the verified central_user_id without deleting any records or duplicating profiles.
    """
    challenge_id = (request.data.get("challenge_id") or "").strip()
    otp = (request.data.get("otp") or "").strip()

    if not challenge_id or len(otp) != 6:
        return Response({"error": "challenge_id and 6-digit otp are required."}, status=status.HTTP_400_BAD_REQUEST)

    challenge = (
        AccountLinkChallenge.objects.select_related("target_profile", "target_profile__user")
        .filter(id=challenge_id, verified_at__isnull=True)
        .first()
    )
    if not challenge or not challenge.target_profile:
        return Response({"error": "Link challenge not found."}, status=status.HTTP_404_NOT_FOUND)

    if challenge.is_expired():
        return Response({"error": "Verification code expired. Please request a new code."}, status=status.HTTP_400_BAD_REQUEST)

    if challenge.attempts >= 3:
        return Response({"error": "Maximum verification attempts exceeded."}, status=status.HTTP_400_BAD_REQUEST)

    if not challenge.otp_hash or not check_password(otp, challenge.otp_hash):
        challenge.attempts += 1
        challenge.save(update_fields=["attempts"])
        remaining = max(0, 3 - challenge.attempts)
        return Response({"error": f"Invalid verification code. {remaining} attempt(s) left."}, status=status.HTTP_400_BAD_REQUEST)

    with transaction.atomic():
        target_profile = StudentProfile.objects.select_for_update().select_related("user").get(pk=challenge.target_profile_id)
        if target_profile.central_user_id and target_profile.central_user_id != challenge.central_user_id:
            return Response(
                {"error": "This GATE profile is already linked to a different CodexPetra account."},
                status=status.HTTP_409_CONFLICT,
            )

        # If a fresh empty profile was already provisioned for this central_user_id (different-email link flow),
        # archive it non-destructively (never delete users or records) so central_user_id remains unique.
        existing_temp = (
            StudentProfile.objects.select_for_update()
            .select_related("user")
            .filter(central_user_id=challenge.central_user_id)
            .exclude(pk=target_profile.pk)
            .first()
        )
        if existing_temp:
            existing_temp.central_user_id = None
            existing_temp.account_status = "archived_linked"
            existing_temp.save(update_fields=["central_user_id", "account_status"])
            existing_temp.user.is_active = False
            existing_temp.user.save(update_fields=["is_active"])
            GateSession.objects.filter(student=existing_temp, revoked_at__isnull=True).update(revoked_at=timezone.now())

        target_profile.central_user_id = challenge.central_user_id
        target_profile.identity_linked_at = timezone.now()
        target_profile.account_status = "active"
        target_profile.save(update_fields=["central_user_id", "identity_linked_at", "account_status"])

        sync_linked_profile_identity(
            target_profile,
            challenge.central_email,
            challenge.central_name,
            challenge.central_role,
            "active",
        )
        challenge.verified_at = timezone.now()
        challenge.save(update_fields=["verified_at"])

    central_refresh = ""
    try:
        central_refresh = decrypt_secret_token(challenge.central_refresh_token_enc)
    except Exception:
        central_refresh = ""

    tokens = issue_gate_session(
        target_profile,
        challenge.central_user_id,
        challenge.central_sid,
        central_refresh,
    )
    return Response(
        {
            "status": "authenticated",
            "linked": True,
            "next_step": "dashboard" if target_profile.is_onboarded else "checkin",
            "access_token": tokens["access_token"],
            "refresh_token": tokens["refresh_token"],
            "expires_in": tokens["expires_in"],
            "user": StudentProfileSerializer(target_profile).data,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def auth_me(request):
    profile = _get_current_student_profile(request)
    return Response(StudentProfileSerializer(profile).data, status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([AllowAny])
def get_student_profile(request):
    """
    Retrieves the current student's preparation profile and onboarding state.
    """
    profile = _get_current_student_profile(request)
    serializer = StudentProfileSerializer(profile)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([AllowAny])
def submit_student_onboarding(request):
    """
    Receives and validates student onboarding confirmation / check-in data.
    Saves the information in the dedicated GATE database and marks is_onboarded = True.
    """
    profile = _get_current_student_profile(request)
    serializer = StudentProfileSerializer(profile, data=request.data, partial=True)

    if serializer.is_valid():
        updated_profile = serializer.save(is_onboarded=True)
        return Response(
            {
                "success": True,
                "message": "Student onboarding check-in confirmed successfully.",
                "profile": StudentProfileSerializer(updated_profile).data,
            },
            status=status.HTTP_200_OK,
        )

    return Response(
        {
            "success": False,
            "errors": serializer.errors,
        },
        status=status.HTTP_400_BAD_REQUEST,
    )
