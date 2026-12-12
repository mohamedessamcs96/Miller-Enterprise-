from datetime import datetime, time, timedelta
from unittest import mock

from django.contrib.auth.models import User
from django.test import TestCase, override_settings
from django.utils import timezone
from rest_framework.test import APIClient

from leads import slots
from leads.models import BookingRequest, BookingSettings, DayOff, WeeklyHours

NO_GOOGLE = override_settings(GOOGLE_CLIENT_ID="", GOOGLE_CLIENT_SECRET="", GOOGLE_REFRESH_TOKEN="")


@NO_GOOGLE
class SlotTests(TestCase):
    def setUp(self):
        WeeklyHours.objects.all().delete()
        # Every day 10:00-12:00, so tests work whatever day they run.
        for d in range(7):
            WeeklyHours.objects.create(weekday=d, start=time(10), end=time(12))
        cfg = BookingSettings.get()
        cfg.fallback_meet_link = "https://meet.google.com/abc-defg-hij"
        cfg.save()
        self.client = APIClient()
        self.day = timezone.localdate() + timedelta(days=3)
        self.ten = datetime.combine(self.day, time(10), timezone.get_current_timezone())

    def book(self, start, **extra):
        return self.client.post("/api/bookings/", {
            "name": "Sara", "email": "sara@example.com", "company": "Acme", "interest": "workshop",
            "slot_start": start.isoformat(), **extra,
        }, format="json")

    def test_slots_are_listed_in_cairo_time(self):
        r = self.client.get("/api/slots/")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data["timezone"], "Africa/Cairo")
        day = next(d for d in r.data["days"] if d["date"] == self.day.isoformat())
        self.assertEqual(len(day["slots"]), 4)  # 10:00, 10:30, 11:00, 11:30
        self.assertTrue(day["slots"][0].endswith("+02:00") or day["slots"][0].endswith("+03:00"))

    def test_booking_takes_the_slot_and_returns_meet_link(self):
        r = self.book(self.ten)
        self.assertEqual(r.status_code, 201, r.data)
        self.assertEqual(r.data["meet_link"], "https://meet.google.com/abc-defg-hij")
        self.assertFalse(r.data["invite_sent"])
        b = BookingRequest.objects.get()
        self.assertEqual(b.status, "booked")
        self.assertEqual(b.slot_end - b.slot_start, timedelta(minutes=30))
        self.assertFalse(slots.is_free(self.ten))
        self.assertEqual(self.book(self.ten, email="other@example.com").status_code, 400)

    def test_slot_is_required_and_must_be_free(self):
        self.assertEqual(self.client.post("/api/bookings/", {"name": "A", "email": "a@example.com", "company": "B"}, format="json").status_code, 400)
        self.assertEqual(self.book(self.ten.replace(hour=13)).status_code, 400)  # outside hours
        self.assertEqual(self.book(timezone.now() + timedelta(hours=1)).status_code, 400)  # too soon

    def test_day_off_and_cancel(self):
        DayOff.objects.create(date=self.day)
        self.assertFalse(slots.is_free(self.ten))
        DayOff.objects.all().delete()
        self.book(self.ten)
        BookingRequest.objects.update(status="closed")
        self.assertTrue(slots.is_free(self.ten))

    def test_status_cannot_be_set_by_visitor(self):
        self.book(self.ten, status="won")
        self.assertEqual(BookingRequest.objects.get().status, "booked")

    def test_invalid_email_rejected(self):
        self.assertEqual(self.book(self.ten, email="nope").status_code, 400)

    @override_settings(GOOGLE_CLIENT_ID="id", GOOGLE_CLIENT_SECRET="s", GOOGLE_REFRESH_TOKEN="t")
    def test_google_meet_link_when_connected(self):
        with mock.patch("leads.google_calendar.busy", return_value=[]), \
             mock.patch("leads.google_calendar.create_event", return_value=("https://meet.google.com/xyz-abcd-efg", "ev1")):
            r = self.book(self.ten)
        self.assertEqual(r.data["meet_link"], "https://meet.google.com/xyz-abcd-efg")
        self.assertTrue(r.data["invite_sent"])
        self.assertEqual(BookingRequest.objects.get().calendar_event_id, "ev1")

    @override_settings(GOOGLE_CLIENT_ID="id", GOOGLE_CLIENT_SECRET="s", GOOGLE_REFRESH_TOKEN="t")
    def test_busy_in_google_calendar_is_hidden(self):
        busy = [(self.ten, self.ten + timedelta(minutes=30))]
        with mock.patch("leads.google_calendar.busy", return_value=busy):
            self.assertFalse(slots.is_free(self.ten))
            self.assertTrue(slots.is_free(self.ten + timedelta(minutes=30)))

    def test_admin_schedule_page(self):
        self.book(self.ten)
        User.objects.create_superuser("admin", "admin@example.com", "pass")
        self.client.login(username="admin", password="pass")
        r = self.client.get("/admin/leads/bookingrequest/schedule/")
        self.assertEqual(r.status_code, 200)
        self.assertContains(r, "Sara · Acme")
        self.assertContains(r, "Free")
