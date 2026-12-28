import hashlib
import os
import secrets
import uuid
from datetime import timedelta

import jwt
from django.conf import settings
from django.utils import timezone
from rest_framework import authentication, exceptions

from apps.internship.models import InternProfile, InternSession

INTERN_JWT_ISSUER = "gate.codexpetra.com/intern"
INTERN_JWT_AUDIENCE = "intern-portal"


def sha256_hex(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def _get_intern_signing_key() -> str:
    for env_key in ("INTERN_JWT_SIGNING_KEY", "GATE_JWT_SIGNING_KEY"):
        val = (getattr(settings, env_key, None) or os.environ.get(env_key, "")).strip()
        if val:
            return val
    return settings.SECRET_KEY


def mint_intern_access_token(profile: InternProfile, session_id: uuid.UUID) -> str:
    now = timezone.now()
    payload = {
        "iss": INTERN_JWT_ISSUER,
        "aud": INTERN_JWT_AUDIENCE,
        "sub": str(profile.id),
        "sid": str(session_id),
        "role": profile.role,
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(minutes=30)).timestamp()),
    }
    return jwt.encode(payload, _get_intern_signing_key(), algorithm="HS256")


def issue_intern_session(profile: InternProfile) -> dict:
    now = timezone.now()
    raw_refresh = secrets.token_urlsafe(48)
    session = InternSession.objects.create(
        intern=profile,
        refresh_token_hash=sha256_hex(raw_refresh),
        expires_at=now + timedelta(days=7),
    )
    access_token = mint_intern_access_token(profile, session.id)
    return {
        "access_token": access_token,
        "refresh_token": raw_refresh,
        "expires_in": 1800,
        "session_id": str(session.id),
    }


class InternshipJWTAuthentication(authentication.BaseAuthentication):
    """
    Authenticates requests exclusively for Internship Portal routes.
    Completely separate from GATE CodexPetraSSOAuthentication.
    """

    def authenticate_header(self, request):
        return 'Bearer realm="intern.gate.codexpetra.com"'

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
                _get_intern_signing_key(),
                algorithms=["HS256"],
                issuer=INTERN_JWT_ISSUER,
                audience=INTERN_JWT_AUDIENCE,
                options={"require": ["iss", "aud", "sub", "sid", "role", "exp", "iat"]},
            )
            session = (
                InternSession.objects.select_related("intern", "intern__user")
                .filter(
                    id=claims["sid"],
                    intern_id=claims["sub"],
                    revoked_at__isnull=True,
                    expires_at__gt=timezone.now(),
                )
                .first()
            )
            if not session:
                raise exceptions.AuthenticationFailed("Internship session expired or revoked.")
            if not session.intern.is_active or not session.intern.user.is_active:
                raise exceptions.AuthenticationFailed("Internship account is disabled.")

            request.intern_session = session
            request.intern_profile = session.intern
            return (session.intern.user, token)
        except exceptions.AuthenticationFailed:
            raise
        except Exception as exc:
            raise exceptions.AuthenticationFailed(f"Invalid internship token: {exc}")
