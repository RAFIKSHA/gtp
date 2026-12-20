import base64
import hashlib
import hmac
import logging
import os
import secrets
import uuid
from datetime import timedelta

import jwt
import requests
from cryptography.fernet import Fernet
from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.db import transaction
from django.utils import timezone
from rest_framework import authentication, exceptions

from apps.academics.models import GatePaper
from apps.students.models import AccountLinkChallenge, GateSession, StudentProfile

User = get_user_model()
logger = logging.getLogger(__name__)

GATE_JWT_ISSUER = "gate.codexpetra.com"
GATE_JWT_AUDIENCE = "gate-api"
BACKCHANNEL_LOGOUT_EVENT = "http://schemas.openid.net/event/backchannel-logout"


def _sha256_hex(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def _get_setting(name: str, default: str = "") -> str:
    val = getattr(settings, name, None)
    if val is not None:
        return str(val).strip()
    return os.environ.get(name, default).strip()


def _get_oidc_issuer() -> str:
    return _get_setting("CODEXPETRA_OIDC_ISSUER", "http://localhost:8000").rstrip("/")


def _get_oidc_token_url() -> str:
    return _get_setting("CODEXPETRA_OIDC_TOKEN_URL", f"{_get_oidc_issuer()}/api/oidc/token/")


def _get_oidc_jwks_url() -> str:
    return _get_setting("CODEXPETRA_OIDC_JWKS_URL", f"{_get_oidc_issuer()}/api/oidc/jwks/")


def _get_oidc_revoke_url() -> str:
    return _get_setting("CODEXPETRA_OIDC_REVOKE_URL", f"{_get_oidc_issuer()}/api/oidc/revoke/")


def _get_oidc_client_id() -> str:
    return _get_setting("CODEXPETRA_OIDC_CLIENT_ID", "gate-portal")


def _get_oidc_client_secret() -> str:
    secret = _get_setting("CODEXPETRA_OIDC_CLIENT_SECRET", "")
    if secret:
        return secret
    if settings.DEBUG:
        return "dev-gate-oidc-client-secret-change-in-prod"
    raise RuntimeError("CODEXPETRA_OIDC_CLIENT_SECRET must be set in production.")


def _get_gate_signing_key() -> str:
    key = _get_setting("GATE_JWT_SIGNING_KEY", "")
    if key:
        return key
    if settings.DEBUG:
        return settings.SECRET_KEY
    raise RuntimeError("GATE_JWT_SIGNING_KEY must be set in production.")


def _get_fernet() -> Fernet:
    digest = hashlib.sha256(_get_gate_signing_key().encode("utf-8")).digest()
    return Fernet(base64.urlsafe_b64encode(digest))


def encrypt_secret_token(raw_token: str) -> str:
    if not raw_token:
        return ""
    return _get_fernet().encrypt(raw_token.encode("utf-8")).decode("ascii")


def decrypt_secret_token(encrypted_token: str) -> str:
    if not encrypted_token:
        return ""
    return _get_fernet().decrypt(encrypted_token.encode("ascii")).decode("utf-8")


def _fetch_jwks(force_refresh: bool = False) -> dict:
    cache_key = f"codexpetra_oidc_jwks:{_get_oidc_jwks_url()}"
    if not force_refresh:
        cached = cache.get(cache_key)
        if cached:
            return cached

    res = requests.get(_get_oidc_jwks_url(), timeout=6)
    res.raise_for_status()
    jwks = res.json()
    cache.set(cache_key, jwks, timeout=300)
    return jwks


def _get_public_key_for_token(token: str):
    header = jwt.get_unverified_header(token)
    kid = header.get("kid")
    for force_refresh in (False, True):
        jwks = _fetch_jwks(force_refresh=force_refresh)
        for jwk in jwks.get("keys", []):
            if not kid or jwk.get("kid") == kid:
                return jwt.algorithms.RSAAlgorithm.from_jwk(jwk)
    raise jwt.InvalidTokenError("No matching JWK found for token kid.")


def verify_oidc_id_token(id_token: str, expected_nonce: str) -> dict:
    public_key = _get_public_key_for_token(id_token)
    claims = jwt.decode(
        id_token,
        public_key,
        algorithms=["RS256"],
        issuer=_get_oidc_issuer(),
        audience=_get_oidc_client_id(),
        options={"require": ["iss", "sub", "aud", "exp", "iat", "nonce"]},
    )
    if not expected_nonce or not hmac.compare_digest(str(claims.get("nonce", "")), str(expected_nonce)):
        raise jwt.InvalidTokenError("OIDC nonce validation failed.")
    return claims


def verify_oidc_refresh_id_token(id_token: str) -> dict:
    public_key = _get_public_key_for_token(id_token)
    return jwt.decode(
        id_token,
        public_key,
        algorithms=["RS256"],
        issuer=_get_oidc_issuer(),
        audience=_get_oidc_client_id(),
        options={"require": ["iss", "sub", "aud", "exp", "iat"]},
    )


def verify_oidc_logout_token(logout_token: str) -> dict:
    public_key = _get_public_key_for_token(logout_token)
    claims = jwt.decode(
        logout_token,
        public_key,
        algorithms=["RS256"],
        issuer=_get_oidc_issuer(),
        audience=_get_oidc_client_id(),
        options={"require": ["iss", "sub", "aud", "exp", "iat", "events", "jti"]},
    )
    if "nonce" in claims:
        raise jwt.InvalidTokenError("Logout token must not contain nonce.")
    events = claims.get("events") or {}
    if BACKCHANNEL_LOGOUT_EVENT not in events:
        raise jwt.InvalidTokenError("Missing backchannel-logout event.")
    return claims


def exchange_authorization_code(code: str, code_verifier: str, redirect_uri: str) -> dict:
    res = requests.post(
        _get_oidc_token_url(),
        json={
            "grant_type": "authorization_code",
            "client_id": _get_oidc_client_id(),
            "client_secret": _get_oidc_client_secret(),
            "code": code,
            "code_verifier": code_verifier,
            "redirect_uri": redirect_uri,
        },
        timeout=8,
    )
    if res.status_code != 200:
        detail = ""
        try:
            detail = res.json().get("error_description") or res.json().get("error") or ""
        except Exception:
            detail = res.text[:200]
        raise ValueError(detail or f"OIDC token exchange failed ({res.status_code}).")
    return res.json()


def refresh_central_oidc_token(central_refresh_token: str) -> dict:
    res = requests.post(
        _get_oidc_token_url(),
        json={
            "grant_type": "refresh_token",
            "client_id": _get_oidc_client_id(),
            "client_secret": _get_oidc_client_secret(),
            "refresh_token": central_refresh_token,
        },
        timeout=8,
    )
    if res.status_code != 200:
        raise ValueError("Central session is expired or revoked.")
    return res.json()


def revoke_central_oidc_token(central_refresh_token: str) -> None:
    if not central_refresh_token:
        return
    try:
        requests.post(
            _get_oidc_revoke_url(),
            json={
                "client_id": _get_oidc_client_id(),
                "client_secret": _get_oidc_client_secret(),
                "token": central_refresh_token,
            },
            timeout=4,
        )
    except Exception as exc:
        logger.warning("Failed to revoke central OIDC token: %s", exc)


def issue_gate_session(
    profile: StudentProfile,
    central_user_id: uuid.UUID,
    central_sid: str,
    central_refresh_token: str,
) -> dict:
    now = timezone.now()
    raw_refresh = secrets.token_urlsafe(48)
    session = GateSession.objects.create(
        student=profile,
        central_user_id=central_user_id,
        central_sid=central_sid or "",
        central_refresh_token_enc=encrypt_secret_token(central_refresh_token),
        gate_refresh_token_hash=_sha256_hex(raw_refresh),
        expires_at=now + timedelta(days=7),
    )
    access_token = mint_gate_access_token(profile, central_user_id, session.id)
    return {
        "access_token": access_token,
        "refresh_token": raw_refresh,
        "expires_in": 900,
        "session_id": str(session.id),
    }


def mint_gate_access_token(profile: StudentProfile, central_user_id: uuid.UUID, session_id: uuid.UUID) -> str:
    now = timezone.now()
    payload = {
        "iss": GATE_JWT_ISSUER,
        "aud": GATE_JWT_AUDIENCE,
        "sub": str(central_user_id),
        "sid": str(session_id),
        "profile_id": str(profile.id),
        "role": "admin" if (profile.user.is_staff or profile.user.is_superuser) else "student",
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(minutes=15)).timestamp()),
    }
    return jwt.encode(payload, _get_gate_signing_key(), algorithm="HS256")


def build_progress_summary(profile: StudentProfile) -> dict:
    return {
        "attempts_count": profile.attempts.count(),
        "bookmarks_count": profile.bookmarks.count(),
        "mock_tests_count": profile.mock_test_attempts.count(),
        "topics_completed_count": profile.topic_progress.filter(is_completed=True).count(),
    }


def mask_email(email: str) -> str:
    if "@" not in email:
        return "***"
    local, domain = email.split("@", 1)
    if len(local) <= 2:
        masked_local = local[0] + "*"
    else:
        masked_local = local[0] + ("*" * (len(local) - 2)) + local[-1]
    return f"{masked_local}@{domain}"


def sync_linked_profile_identity(
    profile: StudentProfile,
    email: str,
    name: str,
    role: str,
    account_status: str,
) -> None:
    user = profile.user
    user_updates = []
    if email and user.email != email:
        user.email = email
        user_updates.append("email")
    should_be_staff = role == "admin"
    if user.is_staff != should_be_staff:
        user.is_staff = should_be_staff
        user_updates.append("is_staff")
    if user.has_usable_password():
        user.set_unusable_password()
        user_updates.append("password")
    if user_updates:
        user.save(update_fields=user_updates)

    profile_updates = []
    if email and profile.email != email:
        profile.email = email
        profile_updates.append("email")
    if not profile.full_name and name:
        profile.full_name = name
        profile_updates.append("full_name")
    if profile.account_status != account_status:
        profile.account_status = account_status
        profile_updates.append("account_status")
    if profile_updates:
        profile.save(update_fields=profile_updates)


def _create_unique_sso_user(central_user_id: uuid.UUID, email: str, name: str, role: str) -> User:
    base = f"cp_{central_user_id.hex[:12]}"
    username = base
    suffix = 1
    while User.objects.filter(username=username).exists():
        username = f"{base}_{suffix}"
        suffix += 1

    user = User(
        username=username,
        email=email,
        first_name=(name[:150] if name else ""),
        is_staff=(role == "admin"),
        is_active=True,
    )
    user.set_unusable_password()
    user.save()
    return user


def resolve_or_challenge_oidc_identity(claims: dict, central_refresh_token: str) -> dict:
    """
    Resolves an authenticated OIDC identity into a GATE StudentProfile:
    1. Matches immutable central_user_id (sub) first (never creates duplicates).
    2. Checks unlinked legacy GATE profiles matching email ONLY if email_verified=True,
       and requires explicit OTP ownership verification before linking.
    3. Otherwise provisions a fresh GATE-only StudentProfile with is_onboarded=False.
    """
    central_user_id = uuid.UUID(str(claims["sub"]))
    email = (claims.get("email") or "").strip().lower()
    email_verified = bool(claims.get("email_verified"))
    name = (claims.get("name") or "").strip()
    role = claims.get("role", "student")
    account_status = claims.get("account_status", "active")
    central_sid = str(claims.get("sid") or "")

    if account_status != "active":
        raise PermissionError("Your CodexPetra account is currently disabled.")

    # 1. Existing linked profile by immutable central_user_id
    linked_profile = (
        StudentProfile.objects.select_related("user")
        .filter(central_user_id=central_user_id)
        .first()
    )
    if linked_profile:
        sync_linked_profile_identity(linked_profile, email, name, role, account_status)
        tokens = issue_gate_session(linked_profile, central_user_id, central_sid, central_refresh_token)
        return {
            "status": "authenticated",
            "next_step": "dashboard" if linked_profile.is_onboarded else "checkin",
            "profile": linked_profile,
            "tokens": tokens,
        }

    # 2. Check for unlinked legacy GATE profile with matching email
    if email:
        legacy_profile = (
            StudentProfile.objects.select_related("user")
            .filter(central_user_id__isnull=True, email__iexact=email)
            .exclude(user__username="student_aspirant")
            .first()
        )
        if legacy_profile:
            if not email_verified:
                return {
                    "status": "unverified_central_email",
                    "email": mask_email(email),
                    "message": (
                        "An existing GATE profile matches this email, but your CodexPetra email "
                        "is not verified yet. Please verify your email on CodexPetra before linking."
                    ),
                }

            challenge = AccountLinkChallenge.objects.create(
                central_user_id=central_user_id,
                central_email=email,
                central_name=name,
                central_email_verified=email_verified,
                central_role=role,
                central_sid=central_sid,
                central_refresh_token_enc=encrypt_secret_token(central_refresh_token),
                target_profile=legacy_profile,
                expires_at=timezone.now() + timedelta(minutes=15),
            )
            return {
                "status": "link_required",
                "challenge_id": str(challenge.id),
                "target_email": mask_email(legacy_profile.email),
                "target_name": legacy_profile.full_name,
                "progress": build_progress_summary(legacy_profile),
            }

    # 3. Brand new GATE student
    with transaction.atomic():
        user = _create_unique_sso_user(central_user_id, email, name, role)
        cs_paper = GatePaper.objects.filter(code="CS").first()
        new_profile = StudentProfile.objects.create(
            user=user,
            central_user_id=central_user_id,
            identity_linked_at=timezone.now(),
            account_status=account_status,
            full_name=name or (email.split("@")[0] if email else "Student"),
            email=email,
            target_gate_year=2026,
            primary_paper=cs_paper,
            is_onboarded=False,
        )

    tokens = issue_gate_session(new_profile, central_user_id, central_sid, central_refresh_token)
    return {
        "status": "authenticated",
        "next_step": "checkin",
        "profile": new_profile,
        "tokens": tokens,
    }


class CodexPetraSSOAuthentication(authentication.BaseAuthentication):
    """
    Validates GATE-scoped signed JWTs bound to an active, unrevoked GateSession.
    Never falls back to unauthenticated users or trusts client-supplied IDs/headers.
    """

    def authenticate_header(self, request):
        return 'Bearer realm="gate.codexpetra.com"'

    def authenticate(self, request):
        auth_header = request.headers.get("Authorization")
        if not auth_header:
            return None

        parts = auth_header.split()
        if len(parts) != 2 or parts[0].lower() != "bearer":
            return None

        token = parts[1].strip()
        try:
            claims = jwt.decode(
                token,
                _get_gate_signing_key(),
                algorithms=["HS256"],
                issuer=GATE_JWT_ISSUER,
                audience=GATE_JWT_AUDIENCE,
                options={"require": ["iss", "aud", "sub", "sid", "exp", "iat"]},
            )
            session = (
                GateSession.objects.select_related("student", "student__user")
                .filter(
                    id=claims["sid"],
                    central_user_id=claims["sub"],
                    revoked_at__isnull=True,
                    expires_at__gt=timezone.now(),
                )
                .first()
            )
            if not session:
                raise exceptions.AuthenticationFailed("Session expired or revoked.")
            if session.student.account_status != "active" or not session.student.user.is_active:
                raise exceptions.AuthenticationFailed("Account is inactive.")

            request.gate_session = session
            request.student_profile = session.student
            return (session.student.user, token)
        except exceptions.AuthenticationFailed:
            raise
        except Exception as exc:
            raise exceptions.AuthenticationFailed(f"Invalid GATE session token: {exc}")
