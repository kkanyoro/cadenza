from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Profile, Event, RSVP, MusicStore
from django.db import transaction
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer


class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        fields = ['user_type', 'instrument', 'bio', 'location']


class UserSerializer(serializers.ModelSerializer):
    # Flattening Profile relationship for frontend
    user_type = serializers.CharField(source='profile.user_type', allow_blank=True, required=False)
    instrument = serializers.CharField(source='profile.instrument', allow_blank=True, required=False)
    bio = serializers.CharField(source='profile.bio', allow_blank=True, required=False)
    location = serializers.CharField(source='profile.location', allow_blank=True, required=False)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'user_type', 'instrument', 'bio', 'location']


class EventSerializer(serializers.ModelSerializer):
    organizer_id = serializers.PrimaryKeyRelatedField(source='organizer', read_only=True)
    is_approved = serializers.BooleanField(read_only=True)
    
    # Define the dynamic field
    user_has_rsvp = serializers.SerializerMethodField()

    class Meta:
        model = Event
        # Add the field to the output JSON
        fields = ['id', 'title', 'description', 'date', 'location', 'organizer_id', 'is_approved', 'user_has_rsvp']

    # Create the method that checks the database
    def get_user_has_rsvp(self, obj):
        request = self.context.get('request')
        # Ensure there is a request and the user is actually logged in
        if request and request.user.is_authenticated:
            # Check if this specific user has an 'Attending' status for this event
            return RSVP.objects.filter(event=obj, user=request.user, status='Attending').exists()
        return False


class RSVPSerializer(serializers.ModelSerializer):
    # Mapping ForeignKeys to exact names for frontend
    event_id = serializers.PrimaryKeyRelatedField(source='event', queryset=Event.objects.all())
    user_id = serializers.PrimaryKeyRelatedField(source='user', queryset=User.objects.all())

    class Meta:
        model = RSVP
        fields = ['event_id', 'user_id', 'status']


class MusicStoreSerializer(serializers.ModelSerializer):
    class Meta:
        model = MusicStore
        fields = ['id', 'name', 'address', 'lat', 'lng']
        

class RegisterSerializer(serializers.ModelSerializer):
    # Explicitly define profile fields to capture
    password = serializers.CharField(write_only=True, style={'input_type': 'password'})
    user_type = serializers.ChoiceField(choices=Profile.USER_TYPES, write_only=True)
    instrument = serializers.CharField(allow_blank=True, required=False, write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'user_type', 'instrument']

    def create(self, validated_data):
        # Extract profile-specific data
        user_type = validated_data.pop('user_type')
        instrument = validated_data.pop('instrument', '')

        # transaction to roll back if Profile creation fails
        with transaction.atomic():
            user = User.objects.create_user(
                username=validated_data['username'],
                email=validated_data.get('email', ''),
                password=validated_data['password']
            )
            
            # Create the linked profile
            Profile.objects.create(
                user=user,
                user_type=user_type,
                instrument=instrument
            )

        return user
    
class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)

        # Add custom claims to the JWT payload
        token['username'] = user.username
        
        # Check the related profile and attach the user_type
        if hasattr(user, 'profile'):
            token['user_type'] = user.profile.user_type
        else:
            token['user_type'] = 'Student' # Fallback just in case

        return token