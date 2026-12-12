"""Free call slots: weekly hours, minus days off, booked calls and busy times in Google Calendar."""

from datetime import datetime, timedelta

from django.utils import timezone

from . import google_calendar
from .models import BookingRequest, BookingSettings, DayOff, WeeklyHours


def _overlaps(start, end, ranges):
    return any(start < b_end and b_start < end for b_start, b_end in ranges)


def build_schedule(now=None, days=None):
    """Every slot in the booking window, with its state.

    Returns [(date, [{"start", "end", "state", "booking"}])] where state is
    free, booked, busy (Google Calendar) or too-soon.
    """
    cfg = BookingSettings.get()
    tz = timezone.get_current_timezone()
    now = now or timezone.now()
    days = days or cfg.days_ahead
    length = timedelta(minutes=cfg.call_minutes)
    step = timedelta(minutes=cfg.call_minutes + cfg.gap_minutes)
    earliest = now + timedelta(hours=cfg.min_notice_hours)

    today = timezone.localtime(now, tz).date()
    last = today + timedelta(days=days)
    days_off = set(DayOff.objects.filter(date__gte=today, date__lte=last).values_list("date", flat=True))
    hours = {}
    for h in WeeklyHours.objects.filter(is_active=True):
        hours.setdefault(h.weekday, []).append(h)

    window_start = datetime.combine(today, datetime.min.time(), tz)
    window_end = datetime.combine(last + timedelta(days=1), datetime.min.time(), tz)
    bookings = list(
        BookingRequest.objects.exclude(status="closed")
        .filter(slot_start__lt=window_end, slot_end__gt=window_start)
    )
    booked = [(b.slot_start, b.slot_end, b) for b in bookings]
    busy = google_calendar.busy(window_start, window_end)

    out = []
    for i in range(days + 1):
        day = today + timedelta(days=i)
        if day in days_off:
            continue
        slots = []
        for h in hours.get(day.weekday(), []):
            start = datetime.combine(day, h.start, tz)
            stop = datetime.combine(day, h.end, tz)
            while start + length <= stop:
                end = start + length
                hit = next((b for s, e, b in booked if start < e and s < end), None)
                if hit:
                    state = "booked"
                elif _overlaps(start, end, busy):
                    state = "busy"
                elif start < earliest:
                    state = "too-soon"
                else:
                    state = "free"
                slots.append({"start": start, "end": end, "state": state, "booking": hit})
                start += step
        if slots:
            out.append((day, slots))
    return out


def free_slots(now=None):
    """[(date, [start, ...])] of slots a visitor can book."""
    out = []
    for day, slots in build_schedule(now):
        free = [s["start"] for s in slots if s["state"] == "free"]
        if free:
            out.append((day, free))
    return out


def is_free(start, now=None):
    for _, slots in free_slots(now):
        if start in slots:
            return True
    return False
