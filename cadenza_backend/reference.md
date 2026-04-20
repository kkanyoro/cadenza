# Cadenza Connect: Master Technical Reference

## 1. Frontend AI Specification Prompt
*Provide this exact prompt to your frontend lead to initialize the Next.js environment.*

> **Project Technical Brief: Cadenza Connect (Frontend Specification)**
>
> **Role:** Act as a Senior Next.js Frontend Architect. I need you to build the frontend for "Cadenza Connect," a decoupled full-stack platform. Read the specifications below and prepare to generate the initial project structure, routing, and core API integration utilities.
>
> **1. Frontend Architecture & Tech Stack**
> * **Framework:** Next.js (Node 18.x+, App Router preferred).
> * **Styling:** Tailwind CSS for responsive, mobile-first UI components.
> * **Map Integration:** Leaflet.js with React-Leaflet (Note: Must be dynamically imported with `ssr: false` to avoid Next.js window undefined errors).
> * **State Management & Data Fetching:** React Context API for global user state; React Query (or SWR) for caching, data synchronization, and optimistic UI updates.
> * **Authentication:** JWT (JSON Web Tokens). Access tokens should be stored in memory/React state, and Refresh tokens in secure HTTP-only cookies (or local storage as a fallback during early dev).
>
> **2. Expected API Contract (Django REST Framework Backend)**
> The frontend must interact with a JSON API. Expect the following entity structures:
> * `User/Profile`: `{ id, username, email, user_type: "Student" | "Teacher", instrument, bio, location }`
> * `Event`: `{ id, title, description, date, location, organizer_id, is_approved }`
> * `RSVP`: `{ event_id, user_id, status: "Going" }`
> * `MusicStore`: `{ id, name, address, lat, lng }`
>
> **3. Core Workflows & Page Routes (`/app` directory structure)**
> * **`/auth/login` & `/auth/register`:** Forms capturing credentials and role-selection. Must handle JWT token retrieval and set global Auth state.
> * **`/dashboard`:** Role-based landing page.
>     * *Teachers:* Interface to create new `Events` and view `is_approved` status.
>     * *Students:* Feed of upcoming `Events` (filtered by backend where `is_approved=True`).
> * **`/teachers`:** Searchable grid displaying teacher profiles. Filterable by `instrument`.
> * **`/events`:** Detailed view of events. Includes "One-Click RSVP" button. **Requirement:** Use optimistic UI updates here.
> * **`/map`:** Full-page Leaflet map pulling `MusicStore` coordinates to display markers.
>
> **4. Development Guardrails & Sync Rules**
> * **Axios/Fetch Interceptors:** Create a centralized API client that automatically attaches the `Authorization: Bearer <token>` header to all requests, and handles 401 Unauthorized responses by refreshing the token.
>
> **Immediate Next Steps for AI:**
> 1. Provide terminal commands to initialize this Next.js project with Tailwind.
> 2. Write the code for the Axios/Fetch utility instance (`lib/api.js`) handling JWT interception.
> 3. Generate the React Context provider code to manage the user's logged-in state and role.

---

## 2. Backend Initialization Commands

```bash
# Environment Setup
python -m venv venv
source venv/bin/activate  # (Or venv\Scripts\activate on Windows)

# Dependencies
pip install django djangorestframework djangorestframework-simplejwt mysqlclient django-cors-headers

# Project Scaffolding
django-admin startproject cadenza_connect .
python manage.py startapp api
```

---

## 3. Project Configuration (`cadenza_connect/settings.py`)

Add the following to your Django settings file to configure installed apps, CORS, MySQL, and JWT authentication.

```python
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',
    'rest_framework_simplejwt',
    'corsheaders',
    'api',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware', # Must be at the top
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
]

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': 'cadenza_db', 
        'USER': 'your_mysql_user',
        'PASSWORD': 'your_mysql_password',
        'HOST': 'localhost',
        'PORT': '3306',
    }
}

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    )
}
```

---

## 4. Database Models (`api/models.py`)

```python
from django.db import models
from django.contrib.auth.models import User

class Profile(models.Model):
    USER_TYPES = (
        ('Student', 'Student'),
        ('Teacher', 'Teacher'),
    )
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    user_type = models.CharField(max_length=10, choices=USER_TYPES)
    instrument = models.CharField(max_length=100, blank=True)
    bio = models.TextField(blank=True)
    location = models.CharField(max_length=255, blank=True)

    def __str__(self):
        return f"{self.user.username} - {self.user_type}"


class Event(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField()
    date = models.DateTimeField()
    location = models.CharField(max_length=255)
    organizer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='organized_events')
    is_approved = models.BooleanField(default=False)
    attendees = models.ManyToManyField(User, through='RSVP', related_name='attending_events')

    def __str__(self):
        return self.title


class RSVP(models.Model):
    STATUS_CHOICES = (
        ('Going', 'Going'),
        ('Maybe', 'Maybe'),
        ('Declined', 'Declined'),
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    event = models.ForeignKey(Event, on_delete=models.CASCADE)
    timestamp = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Going')

    class Meta:
        unique_together = ('user', 'event')

    def __str__(self):
        return f"{self.user.username} - {self.event.title} ({self.status})"


class MusicStore(models.Model):
    name = models.CharField(max_length=200)
    address = models.CharField(max_length=255)
    lat = models.DecimalField(max_digits=9, decimal_places=6)
    lng = models.DecimalField(max_digits=9, decimal_places=6)

    def __str__(self):
        return self.name
```

---

## 5. Admin Panel (`api/admin.py`)

```python
from django.contrib import admin
from .models import Profile, Event, RSVP, MusicStore

@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ('title', 'organizer', 'date', 'location', 'is_approved')
    list_filter = ('is_approved', 'date')
    search_fields = ('title', 'organizer__username')

admin.site.register(Profile)
admin.site.register(RSVP)
admin.site.register(MusicStore)
```

---

## 6. Serializers (`api/serializers.py`)

```python
from rest_framework import serializers
from django.contrib.auth.models import User
from django.db import transaction
from .models import Profile, Event, RSVP, MusicStore

class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        fields = ['user_type', 'instrument', 'bio', 'location']

class UserSerializer(serializers.ModelSerializer):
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

    class Meta:
        model = Event
        fields = ['id', 'title', 'description', 'date', 'location', 'organizer_id', 'is_approved']

class RSVPSerializer(serializers.ModelSerializer):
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
    password = serializers.CharField(write_only=True, style={'input_type': 'password'})
    user_type = serializers.ChoiceField(choices=Profile.USER_TYPES, write_only=True)
    instrument = serializers.CharField(allow_blank=True, required=False, write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'user_type', 'instrument']

    def create(self, validated_data):
        user_type = validated_data.pop('user_type')
        instrument = validated_data.pop('instrument', '')

        with transaction.atomic():
            user = User.objects.create_user(
                username=validated_data['username'],
                email=validated_data.get('email', ''),
                password=validated_data['password']
            )
            Profile.objects.create(
                user=user,
                user_type=user_type,
                instrument=instrument
            )
        return user
```

---

## 7. Custom Permissions (`api/permissions.py`)

```python
from rest_framework import permissions

class IsTeacherOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(
            request.user and 
            request.user.is_authenticated and 
            hasattr(request.user, 'profile') and 
            request.user.profile.user_type == 'Teacher'
        )
```

---

## 8. Views (`api/views.py`)

```python
from rest_framework import viewsets, permissions, status, generics
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from django.contrib.auth.models import User
from .models import Event, RSVP, MusicStore
from .serializers import UserSerializer, EventSerializer, MusicStoreSerializer, RegisterSerializer
from .permissions import IsTeacherOrReadOnly

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (AllowAny,)
    serializer_class = RegisterSerializer

class TeacherViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = UserSerializer

    def get_queryset(self):
        queryset = User.objects.filter(profile__user_type='Teacher')
        instrument_query = self.request.query_params.get('instrument', None)
        if instrument_query:
            queryset = queryset.filter(profile__instrument__icontains=instrument_query)
        return queryset

class EventViewSet(viewsets.ModelViewSet):
    serializer_class = EventSerializer
    permission_classes = [IsTeacherOrReadOnly]

    def get_queryset(self):
        return Event.objects.filter(is_approved=True).order_by('date')

    def perform_create(self, serializer):
        serializer.save(organizer=self.request.user)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def rsvp(self, request, pk=None):
        event = self.get_object()
        user = request.user
        
        rsvp_obj, created = RSVP.objects.get_or_create(user=user, event=event)
        
        if not created:
            if rsvp_obj.status == 'Going':
                rsvp_obj.delete()
                return Response({"status": "RSVP removed"}, status=status.HTTP_200_OK)
            else:
                rsvp_obj.status = 'Going'
                rsvp_obj.save()
                return Response({"status": "RSVP updated to Going"}, status=status.HTTP_200_OK)
        
        return Response({"status": "RSVP successful"}, status=status.HTTP_201_CREATED)

class MusicStoreViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = MusicStore.objects.all()
    serializer_class = MusicStoreSerializer
```

---

## 9. URL Routing

### `api/urls.py`
```python
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import TeacherViewSet, EventViewSet, MusicStoreViewSet, RegisterView

router = DefaultRouter()
router.register(r'teachers', TeacherViewSet, basename='teacher')
router.register(r'events', EventViewSet, basename='event')
router.register(r'stores', MusicStoreViewSet, basename='store')

urlpatterns = [
    path('', include(router.urls)),
    path('auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/register/', RegisterView.as_view(), name='auth_register'),
]
```

### `cadenza_connect/urls.py` (Main Project)
```python
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('api.urls')),
]
```

---

## 10. Execution & Testing Workflows

**Startup Commands:**
```bash
python manage.py makemigrations api
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

**Testing Registration & Login (Terminal/cURL):**
```bash
# 1. Register User
curl -X POST http://localhost:8000/api/auth/register/ \
-H "Content-Type: application/json" \
-d '{"username": "testuser", "password": "password123", "user_type": "Teacher"}'

# 2. Login to get JWT Tokens
curl -X POST http://localhost:8000/api/auth/login/ \
-H "Content-Type: application/json" \
-d '{"username": "testuser", "password": "password123"}'

# 3. Test CORS Configuration
curl -H "Origin: http://localhost:3000" -I http://localhost:8000/api/events/
```