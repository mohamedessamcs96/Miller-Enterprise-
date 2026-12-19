from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from milson.models import Project

User = get_user_model()
PASSWORD = "ships-and-sea-42"


def make_user(username="sara", email="sara@example.com", name="Sara"):
    """Accounts are made in the admin; this is the same thing."""
    return User.objects.create_user(username=username, email=email, password=PASSWORD, first_name=name)


@override_settings(GEMINI_API_KEY="")
class AccountTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def login(self, login, password=PASSWORD):
        return self.client.post("/api/auth/login/", {"login": login, "password": password}, format="json")

    def test_no_self_sign_up(self):
        r = self.client.post("/api/auth/register/", {"name": "X", "email": "x@example.com", "password": PASSWORD}, format="json")
        self.assertEqual(r.status_code, 404)
        self.assertFalse(User.objects.exists())

    def test_login_with_email_or_username(self):
        make_user()
        self.assertEqual(self.login("SARA@example.com").status_code, 200)
        r = self.login("Sara")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data["user"], {"name": "Sara", "email": "sara@example.com", "staff": False})
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {r.data['token']}")
        self.assertEqual(self.client.get("/api/auth/me/").data["projects"], [])

    def test_wrong_password_and_inactive_account(self):
        user = make_user()
        self.assertEqual(self.login("sara", "wrong-one").status_code, 400)
        user.is_active = False
        user.save()
        self.assertEqual(self.login("sara").status_code, 400)
        self.assertEqual(self.login("nobody@example.com").status_code, 400)

    def test_logout(self):
        make_user()
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.login('sara').data['token']}")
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

    def token(self, username="sara", email="sara@example.com"):
        make_user(username, email)
        return self.client.post("/api/auth/login/", {"login": username, "password": PASSWORD}, format="json").data["token"]

    def test_guest_gets_a_plan_from_one_sentence(self):
        r = self.client.post("/api/milson/quick/", {"idea": "A food delivery app like Talabat"}, format="json")
        self.assertEqual(r.status_code, 201)
        self.assertEqual(r.data["name"], "QuickBite")
        self.assertIn("Order", r.data["data"])
        self.assertFalse(r.data["owned"])
        self.assertEqual(len(r.data["guide"]["steps"]), 7)
        self.assertTrue(r.data["guide"]["steps"][0]["output"]["stories"][0]["story"].startswith("As a customer"))

    def test_unknown_idea_uses_generic_plan(self):
        r = self.client.post("/api/milson/quick/", {"idea": "Something for our marketing approvals"}, format="json")
        self.assertEqual(r.status_code, 201)
        self.assertEqual(r.data["source"], "template")

    def test_signed_in_plan_is_saved_and_tracked(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.token()}")
        r = self.client.post("/api/milson/quick/", {"idea": "Ship tracking for our fleet"}, format="json")
        self.assertTrue(r.data["mine"])
        self.client.patch(f"/api/milson/projects/{r.data['id']}/", {"step": 3, "checks": {"US-1-0": True, "x": False}}, format="json")
        me = self.client.get("/api/auth/me/").data
        self.assertEqual(me["projects"][0]["step"], 3)
        self.assertEqual(me["projects"][0]["step_title"], "Plan")
        self.assertEqual(me["projects"][0]["checked"], 1)

    def test_guest_plan_claimed_after_sign_in(self):
        pid = self.client.post("/api/milson/quick/", {"idea": "Stock for our 3 shops"}, format="json").data["id"]
        self.assertEqual(self.client.post(f"/api/milson/projects/{pid}/claim/").status_code, 401)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.token()}")
        r = self.client.post(f"/api/milson/projects/{pid}/claim/")
        self.assertEqual(r.status_code, 200)
        self.assertTrue(r.data["mine"])
        other = APIClient()
        other.credentials(HTTP_AUTHORIZATION=f"Token {self.token('omar', 'omar@example.com')}")
        self.assertEqual(other.get(f"/api/milson/projects/{pid}/").status_code, 200)
        self.assertEqual(other.patch(f"/api/milson/projects/{pid}/", {"step": 2}, format="json").status_code, 403)
        self.assertEqual(other.post(f"/api/milson/projects/{pid}/claim/").status_code, 403)
        self.assertEqual(APIClient().patch(f"/api/milson/projects/{pid}/", {"step": 2}, format="json").status_code, 403)
        self.assertEqual(Project.objects.get(pk=pid).step, 1)


class DashboardTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.boss = User.objects.create_user("boss", "boss@example.com", PASSWORD, is_staff=True)

    def as_boss(self):
        self.client.force_authenticate(self.boss)

    def test_only_staff(self):
        self.assertEqual(self.client.get("/api/manage/overview/").status_code, 401)
        self.client.force_authenticate(make_user())
        for url in ["overview", "bookings", "projects", "ideas", "accounts"]:
            self.assertEqual(self.client.get(f"/api/manage/{url}/").status_code, 403, url)
        self.assertEqual(self.client.post("/api/manage/accounts/", {}, format="json").status_code, 403)

    def test_overview_and_lists(self):
        self.as_boss()
        make_user()
        o = self.client.get("/api/manage/overview/").data
        self.assertEqual((o["accounts"], o["calls"], o["projects"]), (1, 0, 0))
        for url in ["bookings", "projects", "ideas"]:
            self.assertEqual(self.client.get(f"/api/manage/{url}/").data, [])

    def test_create_account_then_it_can_sign_in(self):
        self.as_boss()
        r = self.client.post("/api/manage/accounts/", {"name": "Omar", "email": "Omar@Example.com", "password": PASSWORD}, format="json")
        self.assertEqual(r.status_code, 201)
        self.assertEqual(r.data["email"], "omar@example.com")
        self.assertFalse(r.data["is_staff"])
        self.assertNotIn("password", r.data)
        again = self.client.post("/api/manage/accounts/", {"name": "O", "email": "omar@example.com", "password": PASSWORD}, format="json")
        self.assertEqual(again.status_code, 400)
        weak = self.client.post("/api/manage/accounts/", {"name": "P", "email": "p@example.com", "password": "123"}, format="json")
        self.assertEqual(weak.status_code, 400)
        self.client.force_authenticate(None)
        self.assertEqual(self.client.post("/api/auth/login/", {"login": "omar@example.com", "password": PASSWORD}, format="json").status_code, 200)

    def test_block_and_reset_password(self):
        self.as_boss()
        user = make_user()
        r = self.client.patch(f"/api/manage/accounts/{user.id}/", {"is_active": False}, format="json")
        self.assertFalse(r.data["is_active"])
        self.client.patch(f"/api/manage/accounts/{user.id}/", {"is_active": True, "password": "another-pass-77"}, format="json")
        user.refresh_from_db()
        self.assertTrue(user.check_password("another-pass-77"))

    def test_staff_accounts_are_not_editable_here(self):
        self.as_boss()
        self.assertEqual(self.client.patch(f"/api/manage/accounts/{self.boss.id}/", {"is_active": False}, format="json").status_code, 404)

    def test_booking_status_and_notes(self):
        from leads.models import BookingRequest
        self.as_boss()
        b = BookingRequest.objects.create(name="A", email="a@example.com", company="Co")
        r = self.client.patch(f"/api/manage/bookings/{b.id}/", {"status": "contacted", "notes": "Called", "name": "Hacked"}, format="json")
        self.assertEqual(r.status_code, 200)
        b.refresh_from_db()
        self.assertEqual((b.status, b.notes, b.name), ("contacted", "Called", "A"))
