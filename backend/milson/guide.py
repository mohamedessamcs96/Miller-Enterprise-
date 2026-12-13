"""Milson's step-by-step guide.

Everything here is generated from the team's own answers, without an AI call,
so the guide is fast, free and the same every time. The output is plain data
the frontend renders, plus MILSON.md: a project manifest the team keeps in
their repository so Claude, Codex or Copilot can read the whole plan.
"""

import re

PRICE_NOTE = "Free plans and prices change. Check each tool's pricing page before you commit."

STEPS = [
    {
        "key": "requirements",
        "title": "Requirements",
        "say": "Let's write down what you need, in your own words. No code yet.",
        "free": [
            {"tool": "Claude", "what": "Free plan: paste your answers and ask it to find gaps in your user stories."},
            {"tool": "Gemini", "what": "Free plan: same job, a second opinion."},
        ],
        "paid": [
            {"tool": "Claude", "what": "Pro: longer chats and Projects, so the whole team shares one requirements chat."},
        ],
    },
    {
        "key": "design",
        "title": "UI design",
        "say": "Now we draw the screens. If people can't find the button, the code doesn't matter.",
        "free": [
            {"tool": "Figma", "what": "Starter (free): 3 design files, enough for one project."},
        ],
        "paid": [
            {"tool": "Figma", "what": "Professional: unlimited files, shared libraries, Dev Mode for the people building."},
        ],
    },
    {
        "key": "plan",
        "title": "Plan",
        "say": "Big jobs become small tickets. Each ticket fits in one afternoon.",
        "free": [
            {"tool": "GitHub", "what": "GitHub Projects: a free board next to your code."},
            {"tool": "ClickUp", "what": "Free Forever plan: board, sprints and due dates."},
        ],
        "paid": [
            {"tool": "ClickUp", "what": "Unlimited: more storage, integrations and dashboards for managers."},
        ],
    },
    {
        "key": "architecture",
        "title": "Architecture",
        "say": "A simple map of the system: what talks to what, and where the data lives.",
        "free": [
            {"tool": "Excalidraw", "what": "Draw the boxes and arrows in the browser, free."},
            {"tool": "GitHub", "what": "Mermaid diagrams render free inside GitHub. MILSON.md already has one."},
        ],
        "paid": [
            {"tool": "Figma", "what": "FigJam (in paid Figma plans): diagrams next to your designs."},
        ],
    },
    {
        "key": "build",
        "title": "Build with AI agents",
        "say": "Your AI agent writes the code. You give it the plan, it shows you the plan back, then it builds one ticket at a time.",
        "free": [
            {"tool": "Copilot", "what": "GitHub Copilot Free inside VS Code: a monthly allowance of chat and agent requests."},
            {"tool": "Claude", "what": "Free plan: paste a ticket and MILSON.md, get the code, copy it in."},
            {"tool": "VS Code", "what": "The free editor where the code lives."},
        ],
        "paid": [
            {"tool": "Claude", "what": "Claude Code (in Pro and Max plans): the agent works in your project folder and runs the tests itself."},
            {"tool": "Codex", "what": "OpenAI Codex (in ChatGPT paid plans): an agent that takes a ticket and opens a pull request."},
            {"tool": "Copilot", "what": "Copilot Pro: more agent requests and stronger models."},
        ],
    },
    {
        "key": "test",
        "title": "Test & review",
        "say": "Every change gets checked twice: by tests, and by a reviewer that never gets tired.",
        "free": [
            {"tool": "CodeRabbit", "what": "Reviews every pull request on GitHub. Free for open-source repos, with a free trial and a free IDE extension."},
            {"tool": "GitHub", "what": "GitHub Actions runs your tests on every push (free minutes every month)."},
        ],
        "paid": [
            {"tool": "CodeRabbit", "what": "Pro: full reviews on private company repos, per developer."},
        ],
    },
    {
        "key": "deploy",
        "title": "Deploy",
        "say": "Last stop: put it online so your team can open it from any phone or laptop.",
        "free": [
            {"tool": "PythonAnywhere", "what": "Beginner (free): one Django app at yourname.pythonanywhere.com."},
            {"tool": "Vercel", "what": "Hobby (free): for personal and non-commercial projects only."},
        ],
        "paid": [
            {"tool": "Vercel", "what": "Pro: what a company needs for a commercial app."},
            {"tool": "Railway", "what": "Pay for what you use, after a one-time trial credit. Runs Django and a Postgres database."},
            {"tool": "PythonAnywhere", "what": "Paid plans: your own domain and more power."},
        ],
    },
]

# If the team's app uses AI (a chatbot, summaries, an agent), it needs an API key.
API_KEYS = {
    "free": {
        "name": "Gemini API key from Google AI Studio",
        "steps": [
            "Go to aistudio.google.com and sign in with a Google account.",
            "Click Get API key, then Create API key.",
            "Free plan: daily limits, and Google may use what you send to improve its products. Use test data, not customer data.",
        ],
    },
    "paid": {
        "name": "OpenAI API key for GPT",
        "steps": [
            "Go to platform.openai.com, sign in, and add a payment method under Billing.",
            "Set a monthly spending limit first, so there are no surprises.",
            "Open API keys, then Create new secret key. You pay per use.",
        ],
    },
    "rules": [
        "Put the key in the .env file (GEMINI_API_KEY or OPENAI_API_KEY). Never in the code, on GitHub or in a chat.",
        "If a key leaks, delete it and make a new one straight away.",
    ],
}

HOST_LABEL = {"pythonanywhere": "PythonAnywhere", "vercel": "Vercel", "railway": "Railway"}
STACK_LABEL = {"django": "Django + SQLite (Postgres in production)", "nextjs": "Next.js + a hosted Postgres database"}


def _users(project):
    return [u.strip() for u in project.users.split(",") if u.strip()] or ["team member"]


def _entity(text):
    words = re.sub(r"[^A-Za-z0-9 ]+", " ", text).split()
    return "".join(w[:1].upper() + w[1:] for w in words) or "Item"


def _feature_phrase(feature):
    """'Track ship certificates.' -> 'track ship certificates'"""
    f = feature.strip().rstrip(".")
    return f[:1].lower() + f[1:] if f else f


def _lower_start(text):
    """'Every order...' -> 'every order...', but keep 'HR', 'iPhone' and names like 'Talabat'."""
    t = text.strip().rstrip(".")
    if len(t) > 1 and t[0].isupper() and t[1].islower() and t.split()[0] not in {"I"}:
        return t[0].lower() + t[1:]
    return t


def _a(word):
    return "an" if word[:1].lower() in "aeiou" else "a"


def requirements(project):
    users = [_lower_start(u) for u in _users(project)]
    outcome = _lower_start(project.outcome)
    stories = []
    for i, feature in enumerate(project.features):
        user = users[i % len(users)]
        phrase = _feature_phrase(feature)
        stories.append({
            "id": f"US-{i + 1}",
            "story": f"As {_a(user)} {user}, I want to {phrase}, so that {outcome}.",
            "done_when": [
                f"{_a(user).capitalize()} {user} can {phrase} without help, on the first try.",
                "It works on a phone and on a laptop.",
                "Mistakes show a clear message, not an error page.",
            ],
        })
    return {"stories": stories, "out_of_scope": [
        "Anything not in the list above waits for version 2.",
        "No payments, no public sign-up, unless you add them as features.",
    ]}


def screens(project):
    items = [{"name": "Sign in", "why": "Only your team gets in."},
             {"name": "Dashboard", "why": "What needs attention today, in one look."}]
    for entity in project.data:
        name = _entity(entity)
        items.append({"name": f"{name} list", "why": f"Search and filter every {entity.lower()}."})
        items.append({"name": f"{name} form", "why": f"Add or edit one {entity.lower()}."})
    return {
        "screens": items,
        "figma_steps": [
            "Create a Figma file named after the project.",
            "Add two frames per screen: Mobile (390 wide) and Desktop (1440 wide).",
            "Start in grey boxes (wireframes). Colour comes last.",
            "Make one Button and one Input component and reuse them everywhere.",
            "Use Prototype mode to link the screens and click through it with a real user.",
            "Export each frame as PNG into the repo's /design folder, so the AI agent can see them.",
        ],
    }


def tickets(project):
    out = [{"id": "T-1", "title": "Set up the repo, MILSON.md and the empty app", "size": "S", "sprint": 1}]
    n = 2
    for entity in project.data:
        out.append({"id": f"T-{n}", "title": f"Data: {_entity(entity)} model and admin", "size": "S", "sprint": 1})
        n += 1
    out.append({"id": f"T-{n}", "title": "Sign in and roles", "size": "M", "sprint": 1})
    n += 1
    for i, feature in enumerate(project.features):
        sprint = 2 if i < max(1, len(project.features) // 2 + len(project.features) % 2) else 3
        out.append({"id": f"T-{n}", "title": f"US-{i + 1}: {feature.strip().rstrip('.')}", "size": "M", "sprint": sprint})
        n += 1
    out.append({"id": f"T-{n}", "title": "Dashboard", "size": "M", "sprint": 3})
    out.append({"id": f"T-{n + 1}", "title": f"Deploy to {HOST_LABEL[project.host]}", "size": "S", "sprint": 3})
    return {"tickets": out, "sprints": [
        {"n": 1, "goal": "Foundations, data and sign in"},
        {"n": 2, "goal": "The first half of the features"},
        {"n": 3, "goal": "The rest, the dashboard, and go live"},
    ]}


def architecture(project):
    entities = [_entity(e) for e in project.data] or ["Item"]
    if project.stack == "nextjs":
        parts = [
            {"name": "Next.js app", "does": "Pages and the API routes in one project."},
            {"name": "Postgres", "does": "Stores the data (free tiers: Neon or Supabase)."},
            {"name": HOST_LABEL[project.host], "does": "Runs the app online."},
        ]
    else:
        parts = [
            {"name": "Django app", "does": "Pages, sign in, and a free admin panel to edit any data."},
            {"name": "SQLite / Postgres", "does": "SQLite while building; Postgres on Railway if you grow."},
            {"name": HOST_LABEL[project.host], "does": "Runs the app online."},
        ]
    # Only links we know are true. The team adds the real ones (e.g. an
    # Appointment belongs to a Patient) while planning with their AI agent.
    lines = ["erDiagram"] + [f"    User ||--o{{ {e} : manages" for e in entities]
    for e in ["User", *entities]:
        lines.append(f"    {e} {{ int id  datetime created_at }}")
    why = ("Django gives you sign in and an admin panel for free. Best for internal tools."
           if project.stack == "django" else
           "Next.js is one JavaScript project for pages and API. Best if your team already knows JavaScript.")
    return {"stack": STACK_LABEL[project.stack], "why": why, "parts": parts, "entities": ["User", *entities],
            "mermaid": "\n".join(lines),
            "next": "Ask your AI agent: which of these belong to each other? Add those links to the diagram."}


def prompts(project):
    first = project.features[0].strip().rstrip(".") if project.features else "the first feature"
    return {"api_keys": API_KEYS, "prompts": [
        {"title": "Start (any agent)", "text": "Read MILSON.md. Don't write code yet. Tell me back, in simple words, what we are building, the screens, and the data. List anything unclear."},
        {"title": "Set up", "text": f"Following MILSON.md, set up an empty {STACK_LABEL[project.stack]} project with ticket T-1. Explain each command before you run it."},
        {"title": "One ticket", "text": f"Do the ticket for: {first}. First show me a short plan. After I say yes, write the code and the tests, and run the tests."},
        {"title": "Explain", "text": "Explain the code you just wrote to someone who doesn't code: what each file does, in one line each."},
    ], "rules": [
        "One ticket per chat. Start a new chat for the next ticket.",
        "Always ask for the plan first. Say yes only when you understand it.",
        "Never paste passwords, API keys or customer data into a chat.",
        "Commit after every ticket that works, so you can always go back.",
    ]}


def testing(project):
    return {
        "steps": [
            "Put the code on GitHub (a private repo is fine).",
            "Install the CodeRabbit app on the repo from coderabbit.ai.",
            "Work on a branch per ticket, then open a pull request.",
            "CodeRabbit comments on the pull request in a few minutes: bugs, security, unclear code.",
            "Paste each comment into your AI agent: 'Fix this review comment and explain the fix.'",
            "Merge only when the tests pass and the comments are resolved.",
        ],
        "checklist": [s["done_when"][0] for s in requirements(project)["stories"]] + [
            "Someone who never saw the app can sign in and use it.",
            "A wrong password, an empty form and a slow connection all behave well.",
        ],
    }


def deploy(project):
    host = project.host
    if host == "vercel":
        steps = [
            "Sign in to vercel.com with GitHub and import the repo.",
            "Add your database URL and secrets under Settings → Environment Variables.",
            "Press Deploy. Every push to main deploys again on its own.",
            "Company app? Move to the Pro plan: Hobby is for non-commercial use.",
        ]
    elif host == "railway":
        steps = [
            "Sign in to railway.com with GitHub and create a project from the repo.",
            "Add a Postgres database to the project with one click.",
            ("Set DJANGO_SECRET_KEY, DJANGO_DEBUG=False and ALLOWED_HOSTS in Variables."
             if project.stack == "django" else "Set DATABASE_URL and your secrets in Variables."),
            ("Set the start command (gunicorn) and generate a public domain."
             if project.stack == "django" else "Railway detects Next.js and builds it. Generate a public domain."),
            "Watch Usage: Railway bills for what you use after the trial credit.",
        ]
    else:
        steps = [
            "Create a free Beginner account at pythonanywhere.com.",
            "Open a Bash console and git clone your repo.",
            "Make a virtualenv and pip install -r requirements.txt.",
            "Web tab → Add a new web app → Manual configuration → set the WSGI file to your project.",
            "Set DEBUG=False, run collectstatic, map /static/, press Reload.",
            "Your app is live at yourname.pythonanywhere.com. Free apps must be renewed once in a while from the dashboard.",
        ]
    warning = ""
    if host == "pythonanywhere" and project.stack == "nextjs":
        warning = "PythonAnywhere runs Python apps only. For Next.js, choose Vercel or Railway."
    elif host == "vercel" and project.stack == "django":
        warning = "Vercel is built for JavaScript. Django can run there, but PythonAnywhere or Railway is simpler."
    return {"host": HOST_LABEL[host], "warning": warning, "steps": steps, "before": [
        "DEBUG is off and the secret key is not in the code.",
        "There is a backup of the database.",
        "Every user has their own account. No shared passwords.",
    ]}


def build_guide(project):
    outputs = {
        "requirements": requirements(project),
        "design": screens(project),
        "plan": tickets(project),
        "architecture": architecture(project),
        "build": prompts(project),
        "test": testing(project),
        "deploy": deploy(project),
    }
    steps = []
    for i, step in enumerate(STEPS, start=1):
        steps.append({**step, "n": i, "output": outputs[step["key"]]})
    return {"steps": steps, "price_note": PRICE_NOTE}


def manifest(project):
    """MILSON.md: the project manifest the team keeps in the repo root."""
    g = {s["key"]: s["output"] for s in build_guide(project)["steps"]}
    out = [
        f"# {project.name}",
        "",
        "> MILSON.md: the project manifest, made with Milson by Miller Enterprise.",
        "> AI agents (Claude, Codex, Copilot): read this whole file before you write code.",
        "> Work one ticket at a time. Show a plan first. Write tests. Keep it simple.",
        "",
        "## 1. Requirements",
        "",
        f"**Team:** {project.team or '-'}",
        f"**Problem today:** {project.problem}",
        f"**Users:** {', '.join(_users(project))}",
        f"**Success looks like:** {project.outcome}",
        "",
        "### User stories",
    ]
    for s in g["requirements"]["stories"]:
        out += [f"- **{s['id']}** {s['story']}"] + [f"  - [ ] {d}" for d in s["done_when"]]
    out += ["", "### Out of scope"] + [f"- {x}" for x in g["requirements"]["out_of_scope"]]
    out += ["", "## 2. UI design (Figma)", "", "### Screens"]
    out += [f"- **{s['name']}**: {s['why']}" for s in g["design"]["screens"]]
    out += ["", "### Steps in Figma"] + [f"{i}. {x}" for i, x in enumerate(g["design"]["figma_steps"], 1)]
    out += ["", "Designs live in `/design` as PNG, one per screen.", "", "## 3. Plan", ""]
    for sp in g["plan"]["sprints"]:
        out += [f"### Sprint {sp['n']}: {sp['goal']}"]
        out += [f"- [ ] **{t['id']}** {t['title']} ({t['size']})" for t in g["plan"]["tickets"] if t["sprint"] == sp["n"]]
        out.append("")
    a = g["architecture"]
    out += ["## 4. Architecture", "", f"**Stack:** {a['stack']}. {a['why']}", ""]
    out += [f"- **{p['name']}**: {p['does']}" for p in a["parts"]]
    out += ["", "```mermaid", a["mermaid"], "```", "", a["next"], "", "## 5. Build with AI agents", ""]
    out += [f"- {r}" for r in g["build"]["rules"]]
    k = g["build"]["api_keys"]
    out += ["", "### AI API key (only if the app uses AI)", "", f"**Free:** {k['free']['name']}"]
    out += [f"- {x}" for x in k["free"]["steps"]]
    out += ["", f"**With cost:** {k['paid']['name']}"] + [f"- {x}" for x in k["paid"]["steps"]]
    out += [""] + [f"- {x}" for x in k["rules"]]
    for p in g["build"]["prompts"]:
        out += ["", f"**{p['title']}**", "", f"> {p['text']}"]
    out += ["", "## 6. Test & review (CodeRabbit)", ""]
    out += [f"{i}. {x}" for i, x in enumerate(g["test"]["steps"], 1)]
    out += ["", "### Test checklist"] + [f"- [ ] {x}" for x in g["test"]["checklist"]]
    d = g["deploy"]
    out += ["", f"## 7. Deploy ({d['host']})", ""] + ([f"> {d['warning']}", ""] if d["warning"] else [])
    out += [f"{i}. {x}" for i, x in enumerate(d["steps"], 1)]
    out += ["", "### Before going live"] + [f"- [ ] {x}" for x in d["before"]]
    out += ["", "---", "", f"_{PRICE_NOTE}_", ""]
    return "\n".join(out)


def filename(project):
    return "MILSON.md"
