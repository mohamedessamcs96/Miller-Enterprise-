import logging

from django.db import IntegrityError, transaction
from django.utils import timezone
from rest_framework import generics, serializers
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from . import google_calendar, slots
from .models import BookingSettings
from .serializers import BookingRequestSerializer

log = logging.getLogger(__name__)


class SlotsView(APIView):
    """Free times for the free call, grouped by day (Cairo time)."""

    def get(self, request):
        cfg = BookingSettings.get()
        days = [
            {"date": day.isoformat(), "slots": [timezone.localtime(s).isoformat() for s in starts]}
            for day, starts in slots.free_slots()
        ]
        return Response({"timezone": timezone.get_current_timezone_name(), "call_minutes": cfg.call_minutes, "days": days})


class BookingRequestCreateView(generics.CreateAPIView):
    serializer_class = BookingRequestSerializer
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "leads"

    def perform_create(self, serializer):
        try:
            with transaction.atomic():
                booking = serializer.save()
        except IntegrityError:  # someone booked the same slot a moment ago
            raise serializers.ValidationError({"slot_start": ["Sorry, that time was just taken. Please pick another one."]})

        if google_calendar.configured():
            try:
                booking.meet_link, booking.calendar_event_id = google_calendar.create_event(booking)
                booking.invite_sent = True
            except Exception:
                log.exception("Google Calendar: could not create the call")
                booking.notes = "Google Calendar failed: send the Meet link by hand."
        if not booking.meet_link:
            booking.meet_link = BookingSettings.get().fallback_meet_link
        booking.save(update_fields=["meet_link", "calendar_event_id", "invite_sent", "notes"])
