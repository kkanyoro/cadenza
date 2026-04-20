from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from .views import TeacherViewSet, EventViewSet, MusicStoreViewSet, RegisterView, CustomTokenObtainPairView

# Configure Router
router = DefaultRouter()
router.register(r'teachers', TeacherViewSet, basename='teacher')
router.register(r'events', EventViewSet, basename='event')
router.register(r'stores', MusicStoreViewSet, basename='store')

# Define URL Patterns
urlpatterns = [
    path('', include(router.urls)),
    
    # JWT Authentication Endpoints
    path('auth/login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # User Registration Endpoint
    path('auth/register/', RegisterView.as_view(), name='auth_register'),
]