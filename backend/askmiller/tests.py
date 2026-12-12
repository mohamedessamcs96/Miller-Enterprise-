from django.core.cache import cache
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from askmiller import engine
from askmiller.models import AskMillerQuery

DESC = "We are a dental clinic with 40 staff and we take bookings over the phone."


@override_settings(GEMINI_API_KEY="")
class AskMillerTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()

    def test_fallback_gives_three_relevant_ideas(self):
        ideas = engine.fallback_ideas(DESC)
        self.assertEqual(len(ideas), 3)
        self.assertIn("patient", ideas[0]["description"].lower())

    def test_short_keywords_need_whole_words(self):
        titles = [i["title"] for i in engine.fallback_ideas(DESC)]
        self.assertNotIn("HR request app", titles)

    def test_unknown_business_still_gets_three(self):
        self.assertEqual(len(engine.fallback_ideas("We do something very unusual here, honestly.")), 3)

    def test_ask_and_leave_email(self):
        res = self.client.post("/api/ask-miller/", {"description": DESC}, format="json")
        self.assertEqual(res.status_code, 201)
        body = res.json()
        self.assertEqual(body["source"], "fallback")
        res = self.client.post(f"/api/ask-miller/{body['id']}/email/", {"email": "x@example.com"}, format="json")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(AskMillerQuery.objects.get().email, "x@example.com")

    def test_short_description_rejected(self):
        res = self.client.post("/api/ask-miller/", {"description": "hi"}, format="json")
        self.assertEqual(res.status_code, 400)

    def test_daily_limit_returns_friendly_message(self):
        for _ in range(5):
            self.client.post("/api/ask-miller/", {"description": DESC}, format="json")
        res = self.client.post("/api/ask-miller/", {"description": DESC}, format="json")
        self.assertEqual(res.status_code, 429)
        self.assertIn("Book a free 30-minute call", res.json()["detail"])

    @override_settings(GEMINI_API_KEY="fake")
    def test_gemini_failure_falls_back(self):
        from unittest import mock

        with mock.patch.object(engine, "_ask_gemini", side_effect=RuntimeError("quota")):
            with self.assertLogs("askmiller.engine", level="ERROR"):
                ideas, source = engine.suggest(DESC)
        self.assertEqual(source, "fallback")
        self.assertEqual(len(ideas), 3)
