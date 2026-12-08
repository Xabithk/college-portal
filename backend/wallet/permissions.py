from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAdmin(BasePermission):
    """Allow access only to admin/staff users."""
    def has_permission(self, request, view):
        return bool(
            request.user and request.user.is_authenticated and request.user.is_staff
        )


class IsOwnerOrAdmin(BasePermission):
    """
    Allow read to the owner of the wallet (student) and full access to admin.
    Students can only read their own wallet and can create withdrawal requests.
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        # Admin can do anything
        if request.user.is_staff:
            return True

        # Students can only view their own wallet
        if request.method in SAFE_METHODS:
            return hasattr(request.user, 'student_profile') and obj.student == request.user.student_profile

        return False


class IsAdminOrStudentOwner(BasePermission):
    """
    Admin has full access. Student can only read their own wallet and
    create withdrawal requests (POST).
    """
    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        if request.user.is_staff:
            return True
        # Students can GET their own wallet and POST withdrawal requests
        if request.method in SAFE_METHODS or request.method == 'POST':
            return hasattr(request.user, 'student_profile')
        return False
