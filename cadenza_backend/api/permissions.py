from rest_framework import permissions

class IsTeacherOrReadOnly(permissions.BasePermission):
    """
    Allow only Teachers to create or edit events.
    Students can still view (SAFE_METHODS).
    """
    def has_permission(self, request, view):
        # Allow anyone to view (GET, HEAD, OPTIONS requests)
        if request.method in permissions.SAFE_METHODS:
            return True
        
        return bool(
            request.user and 
            request.user.is_authenticated and 
            hasattr(request.user, 'profile') and 
            request.user.profile.user_type == 'Teacher'
        )