from rest_framework import viewsets, permissions, status, generics
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth.models import User
from .models import Event, RSVP, MusicStore
from .serializers import UserSerializer, EventSerializer, MusicStoreSerializer, RegisterSerializer, CustomTokenObtainPairSerializer
from .permissions import IsTeacherOrReadOnly

# Create your views here.

class TeacherViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Handles the Teacher Directory. 
    ReadOnly because users are created via an Auth endpoint not here.
    """
    serializer_class = UserSerializer

    def get_queryset(self):
        # Only get users with user_type 'Teacher'
        queryset = User.objects.select_related('profile').filter(profile__user_type='Teacher')
        
        # Check if frontend passed an '?instrument=' query parameter
        instrument_query = self.request.query_params.get('instrument', None)
        if instrument_query:
            # icontains makes the search case-insensitive
            queryset = queryset.filter(profile__instrument__icontains=instrument_query)
            
        return queryset

class EventViewSet(viewsets.ModelViewSet):
    """
    Handles the Event Hub.
    Requires Teacher authentication to create/edit but anyone can view.
    """
    serializer_class = EventSerializer
    permission_classes = [IsTeacherOrReadOnly]

    def get_queryset(self):
        return Event.objects.filter(is_approved=True).order_by('date')

    def perform_create(self, serializer):
        serializer.save(organizer=self.request.user)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def rsvp(self, request, pk=None):
        """
        One-Click RSVP endpoint.
        URL: /api/events/{id}/rsvp/
        """
        event = self.get_object()
        user = request.user
        
        rsvp_obj, created = RSVP.objects.get_or_create(user=user, event=event)
        
        if not created:
            # If RSVP exists Un-RSVP
            if rsvp_obj.status == 'Attending':
                rsvp_obj.delete()
                return Response({"status": "RSVP removed"}, status=status.HTTP_200_OK)
            else:
                # Fallback if status was something else
                rsvp_obj.status = 'Attending'
                rsvp_obj.save()
                return Response({"status": "RSVP updated to Attending"}, status=status.HTTP_200_OK)
        
        # If it was just created, they are officially going
        return Response({"status": "RSVP successful"}, status=status.HTTP_201_CREATED)

class MusicStoreViewSet(viewsets.ReadOnlyModelViewSet):
    # ReadOnly since stores are added via admin not user input
    queryset = MusicStore.objects.all()
    serializer_class = MusicStoreSerializer
    
class RegisterView(generics.CreateAPIView):
    """
    User registration endpoint.
    URL: /api/auth/register/
    """
    queryset = User.objects.all()
    permission_classes = (AllowAny,)
    serializer_class = RegisterSerializer
    


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer