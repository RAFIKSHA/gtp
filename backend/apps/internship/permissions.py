from rest_framework import permissions


class IsInternAuthenticated(permissions.BasePermission):
    """Allows access only to authenticated active Internship Portal users."""

    def has_permission(self, request, view):
        profile = getattr(request, "intern_profile", None)
        return bool(
            request.user
            and request.user.is_authenticated
            and profile is not None
            and profile.is_active
        )


class IsInternStudent(permissions.BasePermission):
    """Allows access only to authenticated Internship Students."""

    def has_permission(self, request, view):
        profile = getattr(request, "intern_profile", None)
        return bool(
            request.user
            and request.user.is_authenticated
            and profile is not None
            and profile.is_active
            and profile.role == "student"
        )


class IsInternAdmin(permissions.BasePermission):
    """Allows access only to authenticated Internship Administrators."""

    def has_permission(self, request, view):
        profile = getattr(request, "intern_profile", None)
        return bool(
            request.user
            and request.user.is_authenticated
            and profile is not None
            and profile.is_active
            and profile.role == "admin"
        )
