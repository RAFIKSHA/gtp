from rest_framework import permissions


class IsAdminRole(permissions.BasePermission):
    """
    Grants access only to authenticated administrators verified via CodexPetra OIDC role claims.
    Never trusts client-supplied headers, query parameters, or hardcoded keys.
    """

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and (request.user.is_staff or request.user.is_superuser)
        )


class IsOwnerStudentOrAdmin(permissions.BasePermission):
    """
    Enforces student data isolation:
    Students can access ONLY their own attempts, bookmarks, and profiles.
    Administrators have read/oversight access.
    """

    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False

        if request.user.is_staff or request.user.is_superuser:
            return True

        if hasattr(obj, "student"):
            return obj.student.user == request.user
        if hasattr(obj, "user"):
            return obj.user == request.user

        return False
