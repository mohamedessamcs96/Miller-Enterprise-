import logging
from datetime import timedelta

from django.contrib import admin, messages
from django.template.response import TemplateResponse
from django.urls import path, reverse
from django.utils import timezone
from django.utils.html import format_html

from . import google_calendar, slots
from .models import BookingRequest, BookingSettings, DayOff, WeeklyHours

log = logging.getLogger(__name__)


@admin.register(BookingSettings)
class BookingSettingsAdmin(admin.ModelAdmin):
    fields = ["call_minutes", "gap_minutes", "min_notice_hours", "days_ahead", "fallback_meet_link", "google_status"]
    readonly_fields = ["google_status"]

    @admin.display(description="Google Calendar")
    def google_status(self, obj):
        if google_calendar.configured():
            return "Connected: each call gets its own Google Meet link and the invite is emailed."
        return "Not connected: calls use the fallback Meet link above. See README → Google Calendar."

    def changelist_view(self, request, extra_context=None):
        from django.shortcuts import redirect
        return redirect("admin:leads_bookingsettings_change", BookingSettings.get().pk)

    def has_add_permission(self, request):
        return not BookingSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(WeeklyHours)
class WeeklyHoursAdmin(admin.ModelAdmin):
    list_display = ["__str__", "weekday", "start", "end", "is_active"]
    list_editable = ["weekday", "start", "end", "is_active"]
    list_display_links = ["__str__"]


@admin.register(DayOff)
class DayOffAdmin(admin.ModelAdmin):
    list_display = ["__str__", "note"]
    date_hierarchy = "date"


class UpcomingFilter(admin.SimpleListFilter):
    title = "when"
    parameter_name = "when"

    def lookups(self, request, model_admin):
        return [("upcoming", "Upcoming calls"), ("past", "Past calls")]

    def queryset(self, request, qs):
        now = timezone.now()
        if self.value() == "upcoming":
            return qs.filter(slot_start__gte=now).exclude(status="closed").order_by("slot_start")
        if self.value() == "past":
            return qs.filter(slot_start__lt=now)
        return qs


@admin.register(BookingRequest)
class BookingRequestAdmin(admin.ModelAdmin):
    list_display = ["call_time", "company", "name", "email", "interest", "status", "meet"]
    list_filter = [UpcomingFilter, "status", "interest", "team_size", "preferred_language"]
    list_editable = ["status"]
    search_fields = ["company", "name", "email", "message"]
    readonly_fields = ["created_at", "invite_sent", "calendar_event_id"]
    date_hierarchy = "slot_start"
    actions = ["cancel_calls"]
    fieldsets = [
        ("Call", {"fields": ["slot_start", "slot_end", "meet_link", "invite_sent", "calendar_event_id", "status"]}),
        ("Who", {"fields": ["name", "email", "phone", "company", "team_size", "interest", "preferred_language", "message"]}),
        ("Internal", {"fields": ["notes", "created_at"]}),
    ]

    @admin.display(description="Call time (Cairo)", ordering="slot_start")
    def call_time(self, obj):
        return f"{timezone.localtime(obj.slot_start):%a %d %b, %H:%M}" if obj.slot_start else "—"

    @admin.display(description="Meet")
    def meet(self, obj):
        return format_html('<a href="{}" target="_blank" rel="noreferrer">Join</a>', obj.meet_link) if obj.meet_link else "—"

    @admin.action(description="Cancel the selected calls (frees the time; Google emails the cancellation)")
    def cancel_calls(self, request, queryset):
        done = 0
        for b in queryset.exclude(status="closed"):
            if b.calendar_event_id and google_calendar.configured():
                try:
                    google_calendar.delete_event(b.calendar_event_id)
                except Exception:
                    log.exception("Google Calendar: could not delete %s", b.calendar_event_id)
                    messages.warning(request, f"Could not remove {b} from Google Calendar. Remove it by hand.")
            b.status = "closed"
            b.save(update_fields=["status"])
            done += 1
        messages.success(request, f"Cancelled {done} call(s). Those times are free again.")

    def get_urls(self):
        return [
            path("schedule/", self.admin_site.admin_view(self.schedule_view), name="leads_schedule"),
        ] + super().get_urls()

    def changelist_view(self, request, extra_context=None):
        extra_context = {**(extra_context or {}), "schedule_url": reverse("admin:leads_schedule")}
        return super().changelist_view(request, extra_context)

    def schedule_view(self, request):
        days = slots.build_schedule()
        counts = {"free": 0, "booked": 0, "busy": 0}
        for _, day_slots in days:
            for s in day_slots:
                if s["state"] in counts:
                    counts[s["state"]] += 1
        context = {
            **self.admin_site.each_context(request),
            "title": "Schedule",
            "days": days,
            "counts": counts,
            "google": google_calendar.configured(),
            "opts": self.model._meta,
            "links": {
                "hours": reverse("admin:leads_weeklyhours_changelist"),
                "days_off": reverse("admin:leads_dayoff_changelist"),
                "settings": reverse("admin:leads_bookingsettings_change", args=[BookingSettings.get().pk]),
                "calls": reverse("admin:leads_bookingrequest_changelist") + "?when=upcoming",
            },
            "today": timezone.localdate(),
            "tomorrow": timezone.localdate() + timedelta(days=1),
        }
        return TemplateResponse(request, "admin/leads/schedule.html", context)
