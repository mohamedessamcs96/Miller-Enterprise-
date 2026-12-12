from datetime import timedelta

from rest_framework import serializers

from . import slots
from .models import BookingRequest, BookingSettings


class BookingRequestSerializer(serializers.ModelSerializer):
    slot_start = serializers.DateTimeField()

    class Meta:
        model = BookingRequest
        fields = [
            "name", "email", "phone", "company", "team_size", "interest", "message",
            "preferred_language", "slot_start", "slot_end", "meet_link", "invite_sent",
        ]
        read_only_fields = ["slot_end", "meet_link", "invite_sent"]

    def validate_slot_start(self, value):
        if not slots.is_free(value):
            raise serializers.ValidationError("Sorry, that time was just taken. Please pick another one.")
        return value

    def create(self, data):
        cfg = BookingSettings.get()
        data["slot_end"] = data["slot_start"] + timedelta(minutes=cfg.call_minutes)
        data["status"] = "booked"
        return super().create(data)
