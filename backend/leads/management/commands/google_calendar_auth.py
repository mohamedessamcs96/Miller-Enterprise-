"""Connect Google Calendar once, so each booked call gets a Google Meet link.

1. In Google Cloud Console, enable the Google Calendar API and create an
   OAuth client of type "Desktop app". Put its id and secret in backend/.env
   as GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.
2. Run: python manage.py google_calendar_auth
3. Sign in with the Google account whose calendar should hold the calls.
4. Copy the printed GOOGLE_REFRESH_TOKEN line into backend/.env and restart.
"""

import http.server
import secrets
import urllib.parse
import webbrowser

import requests
from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from leads.google_calendar import SCOPES, TOKEN_URL

PORT = 8765


class Command(BaseCommand):
    help = "Sign in to Google once and print the refresh token for Google Calendar and Meet."

    def handle(self, *args, **options):
        if not (settings.GOOGLE_CLIENT_ID and settings.GOOGLE_CLIENT_SECRET):
            raise CommandError("Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in backend/.env first.")
        redirect = f"http://127.0.0.1:{PORT}/"
        state = secrets.token_urlsafe(16)
        url = "https://accounts.google.com/o/oauth2/v2/auth?" + urllib.parse.urlencode({
            "client_id": settings.GOOGLE_CLIENT_ID, "redirect_uri": redirect, "response_type": "code",
            "scope": " ".join(SCOPES), "access_type": "offline", "prompt": "consent", "state": state,
        })
        result = {}

        class Handler(http.server.BaseHTTPRequestHandler):
            def do_GET(self):
                q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
                result.update({k: v[0] for k, v in q.items()})
                self.send_response(200)
                self.send_header("Content-Type", "text/plain; charset=utf-8")
                self.end_headers()
                self.wfile.write("Done. You can close this tab and go back to the terminal.".encode())

            def log_message(self, *args):
                pass

        self.stdout.write("Opening Google sign-in. If it doesn't open, visit:\n" + url)
        webbrowser.open(url)
        with http.server.HTTPServer(("127.0.0.1", PORT), Handler) as server:
            while "code" not in result and "error" not in result:
                server.handle_request()
        if result.get("state") != state or "code" not in result:
            raise CommandError(f"Google sign-in failed: {result.get('error', 'state mismatch')}")
        r = requests.post(TOKEN_URL, data={
            "code": result["code"], "client_id": settings.GOOGLE_CLIENT_ID,
            "client_secret": settings.GOOGLE_CLIENT_SECRET, "redirect_uri": redirect,
            "grant_type": "authorization_code",
        }, timeout=20)
        r.raise_for_status()
        token = r.json().get("refresh_token")
        if not token:
            raise CommandError("Google did not return a refresh token. Remove the app's access at myaccount.google.com/permissions and try again.")
        self.stdout.write(self.style.SUCCESS("\nAdd this line to backend/.env, then restart the server:\n"))
        self.stdout.write(f"GOOGLE_REFRESH_TOKEN={token}")
