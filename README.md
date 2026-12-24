# Miller Enterprise: website and backend

The company website (React) and its API and admin (Django), built from the
2026 company profile and the brand and launch kit.

```
backend/    Django 5.2 + Django REST Framework (API, admin, Milson)
frontend/   React 19 + Vite + Framer Motion (the website)
dev.sh      starts both for local development
scripts/    setup.sh (first time), run.sh (start), pull.sh (update after git pull)
```

## First-time setup

```bash
# Backend
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
cp .env.example .env                  # then edit it, see below
.venv/bin/python manage.py migrate
.venv/bin/python manage.py seed_content       # loads the profile's content
.venv/bin/python manage.py createsuperuser    # your admin login

# Frontend
cd ../frontend
npm install
```

## Run it

The local development runner requires Node.js/npm and the frontend dependencies
installed with `npm install`. If port 8000 is occupied, choose another backend
port with `BACKEND_PORT=8001`.

```bash
./dev.sh                     # site: http://localhost:5173   admin: http://localhost:5173/admin/
BACKEND_PORT=8001 ./dev.sh   # if port 8000 is taken
```

## Pages

Home, Milson (`/milson`, the old `/ask` link redirects there), Services, Workshops, Our work, About, and
Book a call, as in the website plan. Unknown URLs show a "Lost in space" page.

## What the team edits in the admin (`/admin/`)

| Section | What it controls |
| --- | --- |
| Services | The five services and their examples |
| Workshops | Miller Team Training (9 modules, 46 lessons, edited inline with their tools), Build Sprint, Build Day, Free workshop sample |
| Offers | The "start free, then grow" ladder. **Prices are "On request" until you fill them in.** |
| Client stories | Your work, such as Falcon Shipping: badge, what the team built, link and screenshot (put images in `frontend/public/work/`) |
| Workshops → Free workshop sample | Paste the sample link in "Sample url" and a "Try the free sample" link appears |
| Calls & bookings → Booked calls | Every booked call: time, Meet link, status (new, contacted, booked, won, closed) and private notes. Filter "Upcoming calls"; the **Schedule** button shows every free and booked slot. Select calls and use "Cancel the selected calls" to free their times. |
| Calls & bookings → Weekly hours | When people can book you (Cairo time). Starts as Sunday–Thursday, 10:00–16:00. |
| Calls & bookings → Days off | Days with no calls: holidays, travel, workshop days |
| Calls & bookings → Booking settings | Call length, gap between calls, minimum notice, how many days ahead, and the fallback Google Meet link |
| Ask Miller queries | What teams typed in Milson's "Not sure what to build?" box and the ideas they got |
| Milson projects | Every project a team started with Milson: their answers, the step they reached, stack and host |

Nothing in the admin is published by email. Booking requests are stored for the team to follow up; no email is sent automatically.

## Booking a call and Google Meet

On `/book` a visitor picks a day, then a free time (Cairo time; their own time is
shown too if they are elsewhere), then fills in their details. Free times come from
your weekly hours, minus days off, calls already booked, and (once connected) times
that are busy in your Google Calendar. Two people can never book the same time.

**Without Google Calendar** the confirmation shows the fallback Meet link from
Booking settings. Paste your own link there (open meet.google.com → New meeting →
"Create a meeting for later" gives a link you can reuse).

**With Google Calendar connected** each booking becomes an event in your calendar
with its own Google Meet link, and Google emails the invite with the link to the
visitor. Cancelling a call in the admin removes the event and emails the cancellation.

To connect it, once:

1. In [Google Cloud Console](https://console.cloud.google.com): create a project, enable the
   **Google Calendar API**, set up the OAuth consent screen (External, add yourself as a test user),
   then create an **OAuth client ID** of type **Desktop app**.
2. Put its id and secret in `backend/.env` as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
3. Run `cd backend && .venv/bin/python manage.py google_calendar_auth`, sign in with the Google
   account whose calendar should hold the calls, and copy the printed `GOOGLE_REFRESH_TOKEN=...`
   line into `backend/.env`.
4. Restart Django. Booking settings in the admin then says "Connected".

While the consent screen is in "Testing", Google expires the token after 7 days;
publish the app (it only asks for calendar access) to keep it working.

## Milson, the build guide

Milson (the name comes from Miller) is the logo as a character, and a chat agent.
At `/milson` it always opens with the same fixed message: why it is different from
other AI agents (it follows the software engineering steps, starting from where the
team is). Then:

- **Visitors (not signed in):** "What's your idea? One sentence is enough", with
  examples (a food delivery app like Talabat, ship tracking, shop stock, school
  homework). Milson answers with a first look at the plan and a picture of the full
  plan window, locked. That's all: the chat is closed until they sign in (also after a
  refresh), and the chat API answers 401 without an account. To open all 7 steps they
  sign in, or book a call to get an account; the plan they made is saved to it.
- **Signed in:** "Just an idea, already started, or stuck?" An idea becomes a full
  plan, saved to **My projects** (`/account`), which tracks the step and ticked items
  for every project.
- **One sentence to a plan:** with `GEMINI_API_KEY`, Gemini fills in users, features
  and data. Without it (or if it fails), a matching template is used.
- **Already started / stuck:** "Which step?", then "What happened?", then an answer.
- **Any time:** the team can type any question. With `GEMINI_API_KEY` set, Gemini
  answers as Milson (short, simple, one next action, one question back), using the
  team's project and step. Without a key, Milson answers from the step guide.
- **Coming back:** the browser remembers the project and step, so Milson opens with
  "Welcome back! Last time you were on step 2… How is it going?"
- Questions are limited to `MILSON_CHAT_DAILY_LIMIT` a day per visitor (default 60).

The full plan for a project, step by step, is at `/milson/<id>`. It covers 7 steps:

1. **Requirements**: the team's answers become user stories with "done when" checks.
2. **UI design**: the screens to draw, and the steps in Figma.
3. **Plan**: tickets in 3 sprints (GitHub Projects or ClickUp).
4. **Architecture**: Django or Next.js, the parts, and a Mermaid data diagram.
5. **Build with AI agents**: rules and ready prompts for Claude, Codex or Copilot.
6. **Test & review**: CodeRabbit on every pull request, plus a test checklist.
7. **Deploy**: PythonAnywhere, Vercel or Railway, with a warning when the host does not fit the stack.

Every step lists **free** and **with cost** tools. Prices change, so the page
says to check each tool's pricing page; the tool notes live in `backend/milson/guide.py`.

The guide is written from the team's answers by plain code, with no AI call, so it is
free, fast and the same every time. The team gets a private link
(`/milson/<id>`) to come back to, and downloads **MILSON.md**, a project manifest
they put in their repo for Claude, Codex or Copilot to read. Checked items are saved
in the browser. Anyone with the link can open and edit the project, but nobody can
list or delete projects through the API.

## Idea suggestions (behind Milson's "Not sure what to build?")

Follows the "build it safely" notes in the launch kit:

- The Gemini key lives only in `backend/.env` (`GEMINI_API_KEY`) and never reaches the browser.
- Each visitor gets `ASK_MILLER_DAILY_LIMIT` questions a day (default 5), then a friendly message pointing to a free call.
- Identical questions are answered from a cache for a week.
- With no key, or if Gemini fails (quota, expired key, timeout), visitors still get three ideas from built-in rules by industry (clinics, real estate, e-commerce, manufacturing and distribution, legal, HR, sales).
- The page asks visitors not to paste private data.
- New Milson projects are limited to 20 a day per visitor.

## API

| Method | Path | |
| --- | --- | --- |
| GET | `/api/services/`, `/api/workshops/`, `/api/offers/`, `/api/stories/` | Published content |
| GET | `/api/slots/` | Free call times, by day |
| POST | `/api/bookings/` | Book a call: details plus `slot_start` (20 per hour per visitor) |
| POST | `/api/ask-miller/` | `{"description": "..."}` returns three ideas |
| POST | `/api/ask-miller/<id>/email/` | `{"email": "..."}` (not used by the site now) |
| POST | `/api/milson/chat/` (signed in) | `{"messages": [...], "step": 3, "project": "<id>"}` returns Milson's reply |
| POST | `/api/milson/projects/` | Start a project; returns it with the 7-step guide |
| GET, PATCH | `/api/milson/projects/<id>/` | Open or update a project (step, stack, host…) |
| GET | `/api/milson/projects/<id>/manifest/` | Download MILSON.md |
| POST | `/api/milson/quick/` | `{"idea": "A food delivery app like Talabat"}` makes a full plan from one sentence |
| POST | `/api/milson/projects/<id>/claim/` | Save a plan made before signing up to your account |
| POST | `/api/auth/login/` | `{"login": "<email or username>", "password": "..."}` returns a token (20 per hour per visitor) |
| POST | `/api/auth/logout/` | Sign out (deletes the token) |
| GET | `/api/auth/me/` | You and your projects, with progress |

Signed-in calls send `Authorization: Token <token>`. Only the owner can change a saved
plan; anyone with the link can read it.

**Accounts are only made by you, in the admin.** There is no sign-up page. In
`/admin/` → **Users** → **Add user**: set a username and password, save, then add
the person's first name (shown on the site) and email. They sign in at `/signin`
with the email or the username. To block someone, untick **Active**.

## Tests and checks

```bash
cd backend && .venv/bin/python manage.py test
cd frontend && npx oxlint src && npm run build
```

## Design

Colours are only the workshop palette: cream `#F5F1E8`, near-black `#1A1A18`, orange `#E8602C`, and white cards. Tool logos come from the free [Simple Icons](https://simpleicons.org) set, drawn in one colour; VS Code, AWS, Slack and Codex are not in that set and show as text.

## Animations

The trip to Miller on the Workshops page (a ship travels from Earth past the 9
modules to Miller's planet as you scroll, with a "minutes on Miller = years on
Earth" clock); Milson, the logo as a guide, which floats and speaks with a voice bar
while its lines type out, with an animated 7-step stepper, sliding steps and a
free/with-cost tool switch; word-by-word headlines; page
transitions; a sliding nav pill; scroll reveals with a cursor spotlight; a scrolling
tool-logo strip; and the "1 hour = 7 years" clock. Visitors who
turn on "reduce motion" in their system settings get a still version.

## Before going live

- Add `CSRF_TRUSTED_ORIGINS` with your site's address (e.g. `https://themillerenterprise.com`) so the admin login works.
- Set `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=false`, `DJANGO_ALLOWED_HOSTS` and `CORS_ALLOWED_ORIGINS` in `.env`.
- Move from SQLite to Postgres, and from the in-memory cache to Redis if you run more than one server process (the daily limits use the cache).
- Build the frontend with `npm run build` and set `VITE_API_URL` if the API lives on another domain.
- Fill in prices, demo URLs, real contact details and the founder photo.


## Admin dashboard

Sign in at `/signin` with a staff account (the one you made with `createsuperuser`) and you land on `/dashboard`:
overview, booked calls (change status, write private notes), accounts (create one, reset a password, block or unblock),
Milson plans and Ask Miller ideas. Accounts made here are never staff, and staff accounts are only edited in the Django admin.
The API is under `/api/manage/` and answers staff only.
