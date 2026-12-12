from django.db import models
from django.db.models import Q


class BookingSettings(models.Model):
    """One row: how the free call is booked. Edit it in the admin."""

    call_minutes = models.PositiveSmallIntegerField(default=30, help_text="Length of each call.")
    gap_minutes = models.PositiveSmallIntegerField(default=0, help_text="Free time after each call.")
    min_notice_hours = models.PositiveSmallIntegerField(default=12, help_text="How soon someone can book.")
    days_ahead = models.PositiveSmallIntegerField(default=14, help_text="How far ahead people can book.")
    fallback_meet_link = models.URLField(
        blank=True,
        help_text="Used when Google Calendar is not connected: your own Google Meet link, "
        "e.g. https://meet.google.com/abc-defg-hij",
    )

    class Meta:
        verbose_name = verbose_name_plural = "Booking settings"

    def __str__(self):
        return "Booking settings"

    @classmethod
    def get(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj


class WeeklyHours(models.Model):
    """When you are free for calls, each week (Cairo time)."""

    WEEKDAYS = [(0, "Monday"), (1, "Tuesday"), (2, "Wednesday"), (3, "Thursday"),
                (4, "Friday"), (5, "Saturday"), (6, "Sunday")]

    weekday = models.PositiveSmallIntegerField(choices=WEEKDAYS)
    start = models.TimeField()
    end = models.TimeField()
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["weekday", "start"]
        verbose_name = verbose_name_plural = "Weekly hours"

    def __str__(self):
        return f"{self.get_weekday_display()} {self.start:%H:%M}–{self.end:%H:%M}"


class DayOff(models.Model):
    """A day with no calls: holidays, travel, workshops."""

    date = models.DateField(unique=True)
    note = models.CharField(max_length=120, blank=True)

    class Meta:
        ordering = ["date"]
        verbose_name = "Day off"
        verbose_name_plural = "Days off"

    def __str__(self):
        return f"{self.date:%a %d %b %Y}"


class BookingRequest(models.Model):
    """A booked free call, sent from the Book page."""

    STATUS_CHOICES = [
        ("new", "New"),
        ("contacted", "Contacted"),
        ("booked", "Call booked"),
        ("won", "Became a client"),
        ("closed", "Closed / cancelled"),
    ]
    INTEREST_CHOICES = [
        ("build", "Build software & agents"),
        ("workshop", "Workshop"),
        ("deploy", "Deploy"),
        ("test", "Test"),
        ("local-ai", "Private local AI"),
        ("other", "Not sure yet"),
    ]
    TEAM_SIZE_CHOICES = [
        ("1-19", "1–19"),
        ("20-50", "20–50"),
        ("51-150", "51–150"),
        ("151-300", "151–300"),
        ("300+", "300+"),
    ]

    name = models.CharField(max_length=120)
    email = models.EmailField()
    phone = models.CharField(max_length=40, blank=True)
    company = models.CharField(max_length=160)
    team_size = models.CharField(max_length=10, choices=TEAM_SIZE_CHOICES, blank=True)
    interest = models.CharField(max_length=10, choices=INTEREST_CHOICES, default="other")
    message = models.TextField(blank=True)
    preferred_language = models.CharField(
        max_length=2, choices=[("en", "English"), ("ar", "Egyptian Arabic")], default="en"
    )
    slot_start = models.DateTimeField(null=True, blank=True, verbose_name="Call time")
    slot_end = models.DateTimeField(null=True, blank=True)
    meet_link = models.URLField(blank=True, verbose_name="Google Meet link")
    calendar_event_id = models.CharField(max_length=200, blank=True, editable=False)
    invite_sent = models.BooleanField(default=False, help_text="Google Calendar emailed the invite.")
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default="new")
    notes = models.TextField(blank=True, help_text="Internal notes, never shown to the client")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Booked call"
        constraints = [
            # One call per time slot, unless it was cancelled.
            models.UniqueConstraint(
                fields=["slot_start"], condition=~Q(status="closed") & Q(slot_start__isnull=False),
                name="one_call_per_slot",
            ),
        ]

    def __str__(self):
        return f"{self.company} · {self.name}"
