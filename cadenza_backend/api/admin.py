from django.contrib import admin
from .models import Profile, Event, RSVP, MusicStore

# Customizing Event view
@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    # Columns in the main list view
    list_display = ('title', 'organizer', 'date', 'location', 'is_approved')
    # Filter sidebar
    list_filter = ('is_approved', 'date')
    # Search bar
    search_fields = ('title', 'organizer__username')

admin.site.register(Profile)
admin.site.register(RSVP)
admin.site.register(MusicStore)