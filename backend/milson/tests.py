from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from .models import Project

PAYLOAD = {
    "name": "Fleet reports",
    "team": "Operations at a shipping company",
    "problem": "Ship reports arrive by email and get lost.",
    "users": "captain, office manager",
    "outcome": "every report is found in seconds",
    "features": ["Send a daily report from the ship.", "See all reports for one ship"],
    "data": ["Ship", "Report"],
}


class MilsonTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()

    def create(self, **extra):
        return self.client.post("/api/milson/projects/", {**PAYLOAD, **extra}, format="json")

    def test_create_returns_seven_step_guide(self):
        r = self.create()
        self.assertEqual(r.status_code, 201)
        steps = r.data["guide"]["steps"]
        self.assertEqual([s["key"] for s in steps],
                         ["requirements", "design", "plan", "architecture", "build", "test", "deploy"])
        for s in steps:
            self.assertTrue(s["free"], s["key"])
            self.assertTrue(s["paid"], s["key"])

    def test_user_stories_come_from_features(self):
        stories = self.create().data["guide"]["steps"][0]["output"]["stories"]
        self.assertEqual(len(stories), 2)
        self.assertEqual(stories[0]["story"],
                         "As a captain, I want to send a daily report from the ship, so that every report is found in seconds.")
        self.assertIn("office manager", stories[1]["story"])

    def test_screens_and_entities(self):
        steps = self.create().data["guide"]["steps"]
        names = [s["name"] for s in steps[1]["output"]["screens"]]
        self.assertIn("Ship list", names)
        self.assertIn("Report form", names)
        self.assertEqual(steps[3]["output"]["entities"], ["User", "Ship", "Report"])
        self.assertIn("User ||--o{ Report : manages", steps[3]["output"]["mermaid"])

    def test_deploy_follows_host(self):
        pid = self.create().data["id"]
        r = self.client.patch(f"/api/milson/projects/{pid}/", {"host": "vercel", "step": 7}, format="json")
        self.assertEqual(r.status_code, 200)
        deploy = r.data["guide"]["steps"][6]["output"]
        self.assertEqual(deploy["host"], "Vercel")
        self.assertTrue(any("non-commercial" in s for s in deploy["steps"]))

    def test_warns_when_host_does_not_fit_stack(self):
        deploy = self.create(stack="nextjs").data["guide"]["steps"][6]["output"]
        self.assertIn("Python apps only", deploy["warning"])
        self.assertEqual(self.create().data["guide"]["steps"][6]["output"]["warning"], "")

    def test_validation(self):
        self.assertEqual(self.create(features=[]).status_code, 400)
        self.assertEqual(self.create(data=["x" * 41]).status_code, 400)
        pid = self.create().data["id"]
        self.assertEqual(self.client.patch(f"/api/milson/projects/{pid}/", {"step": 9}, format="json").status_code, 400)

    def test_manifest_download(self):
        pid = self.create().data["id"]
        r = self.client.get(f"/api/milson/projects/{pid}/manifest/")
        self.assertEqual(r.status_code, 200)
        self.assertIn('filename="MILSON.md"', r["Content-Disposition"])
        text = r.content.decode()
        self.assertTrue(text.startswith("# Fleet reports"))
        self.assertIn("```mermaid", text)
        self.assertIn("CodeRabbit", text)
        self.assertIn("pythonanywhere.com", text)

    def test_no_delete_and_no_list(self):
        pid = self.create().data["id"]
        self.assertEqual(self.client.delete(f"/api/milson/projects/{pid}/").status_code, 405)
        self.assertEqual(self.client.get("/api/milson/projects/").status_code, 405)
        self.assertEqual(Project.objects.count(), 1)


@override_settings(GEMINI_API_KEY="")
class MilsonChatTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.client.force_authenticate(get_user_model().objects.create_user("coach", password="x-long-pass-1"))

    def test_chat_needs_an_account(self):
        r = APIClient().post("/api/milson/chat/", {"messages": [{"role": "user", "text": "hi"}]}, format="json")
        self.assertEqual(r.status_code, 401)

    def ask(self, text, **extra):
        return self.client.post("/api/milson/chat/", {"messages": [{"role": "user", "text": text}], **extra}, format="json")

    def test_answers_about_the_step_asked(self):
        r = self.ask("How do I put it online on Railway?")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data["step"], 7)
        self.assertEqual(r.data["source"], "guide")
        self.assertTrue(r.data["reply"].rstrip().endswith("?"))

    def test_error_stays_on_the_chosen_step(self):
        r = self.ask("I get an error in Figma when I export", step=2)
        self.assertEqual(r.data["step"], 2)
        self.assertIn("paste it into your AI agent", r.data["reply"])

    def test_uses_the_project(self):
        pid = self.client.post("/api/milson/projects/", PAYLOAD, format="json").data["id"]
        r = self.ask("what are my user stories?", project=pid, step=1)
        self.assertIn("As a captain", r.data["reply"])

    def test_last_message_must_be_users(self):
        r = self.client.post("/api/milson/chat/", {"messages": [{"role": "milson", "text": "hi"}]}, format="json")
        self.assertEqual(r.status_code, 400)

    def test_api_key_help(self):
        r = self.ask("Where do I get an API key? Is there a free one?")
        self.assertEqual(r.data["step"], 5)
        self.assertIn("aistudio.google.com", r.data["reply"])
        self.assertIn("platform.openai.com", r.data["reply"])
