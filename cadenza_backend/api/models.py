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
        ('Attending', 'Attending'),
        ('Not Attending', 'Not Attending'),
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    event = models.ForeignKey(Event, on_delete=models.CASCADE)
    timestamp = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Attending')

    class Meta:
        unique_together = ('user', 'event') # Prevents double RSVPing

    def __str__(self):
        return f"{self.user.username} - {self.event.title} ({self.status})"


class MusicStore(models.Model):
    name = models.CharField(max_length=200)
    address = models.CharField(max_length=255)
    lat = models.DecimalField(max_digits=9, decimal_places=6)
    lng = models.DecimalField(max_digits=9, decimal_places=6)

    def __str__(self):
        return self.name