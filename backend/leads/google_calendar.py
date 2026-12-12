"""Google Calendar: create the call with a Google Meet link, and read busy times.

Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and GOOGLE_REFRESH_TOKEN in .env
(run `python manage.py google_calendar_auth` once to get the refresh token).
Without them, everything still works: calls use the fallback Meet link from
Booking settings, and Google is never called.
"""

import logging
import uuid

import requests
from django.conf import settings
from django.core.cache import cache

log = logging.getLogger(__name__)

SCOPES = [
    "https://www.googleapis.com/auth/calendar.events",
    "https://www.googleapis.com/auth/calendar.freebusy",
]
TOKEN_URL = "https://oauth2.googleapis.com/token"
API = "https://www.googleapis.com/calendar/v3"


def configured():
    return bool(settings.GOOGLE_CLIENT_ID and settings.GOOGLE_CLIENT_SECRET and settings.GOOGLE_REFRESH_TOKEN)


def _token():
    token = cache.get("google-access-token")
    if token:
        return token
    r = requests.post(TOKEN_URL, data={
        "client_id": settings.GOOGLE_CLIENT_ID,
        "client_secret": settings.GOOGLE_CLIENT_SECRET,
        "refresh_token": settings.GOOGLE_REFRESH_TOKEN,
        "grant_type": "refresh_token",
    }, timeout=15)
    r.raise_for_status()
    data = r.json()
    cache.set("google-access-token", data["access_token"], max(60, data.get("expires_in", 3600) - 120))
    return data["access_token"]


def _headers():
    return {"Authorization": f"Bearer {_token()}"}


def _calendar():
    return settings.GOOGLE_CALENDAR_ID or "primary"


def busy(start, end):
    """Busy (start, end) ranges in your calendar. Cached for 2 minutes; [] on any problem."""
    if not configured():
        return []
    key = f"google-busy-{start:%Y%m%d}-{end:%Y%m%d}"
    cached = cache.get(key)
    if cached is not None:
        return cached
    try:
        r = requests.post(f"{API}/freeBusy", headers=_headers(), json={
            "timeMin": start.isoformat(), "timeMax": end.isoformat(), "items": [{"id": _calendar()}],
        }, timeout=15)
        r.raise_for_status()
        from django.utils.dateparse import parse_datetime
        ranges = [
            (parse_datetime(b["start"]), parse_datetime(b["end"]))
            for b in r.json()["calendars"][_calendar()].get("busy", [])
        ]
    except Exception:
        log.exception("Google Calendar: could not read busy times")
        return []
    cache.set(key, ranges, 120)
    return ranges


def create_event(booking):
    """Create the call in Google Calendar with a Meet link and email the invite. Returns (meet_link, event_id)."""
    lang = dict(booking.__class__._meta.get_field("preferred_language").choices)[booking.preferred_language]
    body = {
        "summary": f"Miller Enterprise · free call with {booking.company}",
        "description": (
            f"Free 30-minute call with {booking.name} ({booking.company}).\n"
            f"Language: {lang}\n\n{booking.message or ''}"
        ).strip(),
        "start": {"dateTime": booking.slot_start.isoformat(), "timeZone": settings.TIME_ZONE},
        "end": {"dateTime": booking.slot_end.isoformat(), "timeZone": settings.TIME_ZONE},
        "attendees": [{"email": booking.email, "displayName": booking.name}],
        "conferenceData": {"createRequest": {
            "requestId": uuid.uuid4().hex, "conferenceSolutionKey": {"type": "hangoutsMeet"},
        }},
        "reminders": {"useDefault": True},
    }
    r = requests.post(
        f"{API}/calendars/{_calendar()}/events",
        params={"conferenceDataVersion": 1, "sendUpdates": "all"},
        headers=_headers(), json=body, timeout=20,
    )
    r.raise_for_status()
    event = r.json()
    return event.get("hangoutLink", ""), event["id"]


def delete_event(event_id):
    """Remove the call from the calendar and email the cancellation."""
    r = requests.delete(
        f"{API}/calendars/{_calendar()}/events/{event_id}",
        params={"sendUpdates": "all"}, headers=_headers(), timeout=15,
    )
    if r.status_code not in (200, 204, 404, 410):
        r.raise_for_status()
