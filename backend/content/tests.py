from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIClient

from content.models import Service


class ContentApiTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_content", stdout=open("/dev/null", "w"))

    def setUp(self):
        self.client = APIClient()

    def test_services_listed_in_order(self):
        res = self.client.get("/api/services/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()[0]["slug"], "build")
        self.assertEqual(len(res.json()), 4)

    def test_unpublished_hidden(self):
        Service.objects.filter(slug="test").update(is_published=False)
        slugs = [s["slug"] for s in self.client.get("/api/services/").json()]
        self.assertNotIn("test", slugs)

    def test_featured_workshop_has_agenda(self):
        res = self.client.get("/api/workshops/build-sprint/")
        self.assertEqual(len(res.json()["agenda"]), 6)

    def test_team_training_has_nine_modules_and_46_lessons(self):
        data = self.client.get("/api/workshops/team-training/").json()
        self.assertTrue(data["is_featured"])
        featured = [w["slug"] for w in self.client.get("/api/workshops/").json() if w["is_featured"]]
        self.assertEqual(featured, ["team-training"])
        self.assertEqual(len(data["modules"]), 9)
        self.assertEqual(sum(len(m["lessons"]) for m in data["modules"]), 46)

    def test_seed_is_idempotent(self):
        call_command("seed_content", stdout=open("/dev/null", "w"))
        self.assertEqual(Service.objects.filter(is_published=True).count(), 4)

    def test_first_client_story(self):
        story = self.client.get("/api/stories/").json()[0]
        self.assertEqual(story["client"], "Falcon Shipping")
        self.assertEqual(story["badge"], "First client · Latest work")
        self.assertEqual(story["url"], "https://falcon.nyf.app/login")
        self.assertEqual(len(story["how_we_helped"]), 3)

    def test_removed_endpoints_are_gone(self):
        self.assertEqual(self.client.get("/api/demos/").status_code, 404)
        self.assertEqual(self.client.get("/api/learn/").status_code, 404)

    def test_api_is_read_only(self):
        res = self.client.post("/api/services/", {"title": "x"})
        self.assertEqual(res.status_code, 405)
