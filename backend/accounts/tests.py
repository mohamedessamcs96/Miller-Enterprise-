from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from milson.models import Project

User = get_user_model()


@override_settings(GEMINI_API_KEY="")
class AccountTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def register(self, email="sara@example.com", password="ships-and-sea-42"):
        return self.client.post("/api/auth/register/", {"name": "Sara", "email": email, "password": password}, format="json")

    def test_register_and_me(self):
        r = self.register(email="Sara@Example.com")
        self.assertEqual(r.status_code, 201)
        self.assertEqual(r.data["user"], {"name": "Sara", "email": "sara@example.com"})
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {r.data['token']}")
        me = self.client.get("/api/auth/me/")
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.data["projects"], [])

    def test_duplicate_email_and_weak_password(self):
        self.register()
        r = self.register(email="SARA@example.com")
        self.assertEqual(r.status_code, 400)
        self.assertIn("email", r.data)
        r = self.register(email="new@example.com", password="12345678")
        self.assertEqual(r.status_code, 400)
        self.assertIn("password", r.data)

    def test_login_logout(self):
        self.register()
        bad = self.client.post("/api/auth/login/", {"email": "sara@example.com", "password": "wrong-one"}, format="json")
        self.assertEqual(bad.status_code, 400)
        r = self.client.post("/api/auth/login/", {"email": "SARA@example.com", "password": "ships-and-sea-42"}, format="json")
        self.assertEqual(r.status_code, 200)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {r.data['token']}")
        self.assertEqual(self.client.post("/api/auth/logout/").status_code, 204)
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 401)

    def test_stale_token_still_sees_public_pages(self):
        self.client.credentials(HTTP_AUTHORIZATION="Token not-a-real-token")
        self.assertEqual(self.client.get("/api/slots/").status_code, 200)
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 401)


@override_settings(GEMINI_API_KEY="")
class QuickPlanTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def sign_in(self, email="sara@example.com"):
        r = self.client.post("/api/auth/register/", {"name": "Sara", "email": email, "password": "ships-and-sea-42"}, format="json")
        return r.data["token"]

    def test_guest_gets_a_plan_from_one_sentence(self):
        r = self.client.post("/api/milson/quick/", {"idea": "A food delivery app like Talabat"}, format="json")
        self.assertEqual(r.status_code, 201)
        self.assertEqual(r.data["name"], "QuickBite")
        self.assertIn("Order", r.data["data"])
        self.assertFalse(r.data["owned"])
        self.assertEqual(len(r.data["guide"]["steps"]), 7)

    def test_unknown_idea_uses_generic_plan(self):
        r = self.client.post("/api/milson/quick/", {"idea": "Something for our marketing approvals"}, format="json")
        self.assertEqual(r.status_code, 201)
        self.assertEqual(r.data["source"], "template")
        self.assertTrue(r.data["features"])

    def test_signed_in_plan_is_saved_and_tracked(self):
        token = self.sign_in()
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token}")
        r = self.client.post("/api/milson/quick/", {"idea": "Ship tracking for our fleet"}, format="json")
        self.assertTrue(r.data["mine"])
        self.client.patch(f"/api/milson/projects/{r.data['id']}/", {"step": 3, "checks": {"US-1-0": True, "x": False}}, format="json")
        me = self.client.get("/api/auth/me/").data
        self.assertEqual(me["projects"][0]["step"], 3)
        self.assertEqual(me["projects"][0]["step_title"], "Plan")
        self.assertEqual(me["projects"][0]["checked"], 1)

    def test_guest_plan_claimed_after_sign_up(self):
        pid = self.client.post("/api/milson/quick/", {"idea": "Stock for our 3 shops"}, format="json").data["id"]
        self.assertEqual(self.client.post(f"/api/milson/projects/{pid}/claim/").status_code, 401)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.sign_in()}")
        r = self.client.post(f"/api/milson/projects/{pid}/claim/")
        self.assertEqual(r.status_code, 200)
        self.assertTrue(r.data["mine"])
        # Someone else can open the shared link, but not change it or take it.
        other = APIClient()
        other.credentials(HTTP_AUTHORIZATION=f"Token {self.sign_in('omar@example.com')}")
        self.assertEqual(other.get(f"/api/milson/projects/{pid}/").status_code, 200)
        self.assertEqual(other.patch(f"/api/milson/projects/{pid}/", {"step": 2}, format="json").status_code, 403)
        self.assertEqual(other.post(f"/api/milson/projects/{pid}/claim/").status_code, 403)
        self.assertEqual(APIClient().patch(f"/api/milson/projects/{pid}/", {"step": 2}, format="json").status_code, 403)
        self.assertEqual(Project.objects.get(pk=pid).step, 1)
