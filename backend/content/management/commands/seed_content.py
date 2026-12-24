"""Load the website content from the 2026 company profile.

Safe to run again: it updates existing rows instead of duplicating them.
Miller teaches teams to build; the copy says so. Prices are left as "On request" until the team fills them in the admin.
"""

from django.core.management.base import BaseCommand
from django.db import transaction

from content.models import AgendaStep, ClientStory, Offer, Service, TrainingModule, Workshop

# Miller teaches: the client's own team does the building, Miller trains and coaches.
SERVICES = [
    ("build", "Learn to build software & AI agents", "Hands-on workshops where your own people build the internal apps, dashboards and AI agents they need. We teach, guide and review; your team does the building.", "A sales team learns to build an agent that logs WhatsApp orders and summarises them for the manager every day.", "agent"),
    ("deploy", "Learn to deploy", "Your team learns to put what it builds online safely: hosting, domains, sign-in and automatic updates, starting on free tiers where possible.", "An HR team puts its own request app live on the company subdomain in an afternoon.", "rocket"),
    ("test", "Learn to test", "AI writes code fast, but it needs checking. We teach your team to test apps and agents and to review AI-written code before it ships.", "Before launch, a team tests its booking agent on 200 real customer questions.", "shield"),
    ("workshops", "Workshops & consultations", "Every engagement is customised for your company: we start from your team's real problems, your tools and your data. Consultations help you choose what your team should build first, which AI tools are safe for your data, and how to grow skills inside the team.", "", "spark"),
]

SPRINT_AGENDA = [
    (1, "Find the real problem", "Interview a colleague and turn the pain into user stories with AI.", "Claude, Gemini"),
    (1, "Design it", "Sketch the screens, then refine them with AI.", "Figma"),
    (1, "Plan as a team", "Turn stories into tickets and a mini sprint.", "ClickUp"),
    (2, "Build with AI agents", "Plan first, then let the agent write the code.", "VS Code, AI agent"),
    (2, "Test and make it safe", "Test the app, review AI code, protect data and secrets.", "Checklist"),
    (2, "Deploy and demo", "Put it online and present it to managers.", "GitHub, Vercel"),
]

# The Miller team training, rephrased from Mohamed's "First Day as a Software
# Engineer" workshop: a company's own team learns to build its software.
TRAINING_MODULES = [
    (1, "The reality of building software", "What it really takes to build software for your company, and what AI can and can't do for you.", "", [
        "Welcome: how this training works",
        "Can AI build it for us? What AI can and can't replace",
        "Where your app will live: hosting and the cloud",
        "Growing up: why engineering still matters as you scale",
    ]),
    (2, "From your company's problem to requirements", "Turn a real pain in your team's work into clear requirements everyone agrees on.", "Claude, Gemini", [
        "The first meeting with the people who will use the app",
        "Defining the problem and writing requirements",
        "Writing user stories",
        "Acceptance criteria: knowing when it's done",
        "Using AI to write user stories and sketch the app",
    ]),
    (3, "Design", "Sketch the screens, design them with AI, and turn them into working screens.", "Figma, Claude", [
        "UI, UX and sketching the screens",
        "Designing with Figma and Claude",
        "From Figma design to working screens",
        "Improving the design with Claude and Figma",
    ]),
    (4, "Working as a build team", "Plan, split and track the work like a real software team.", "ClickUp, GitHub, Slack, Fathom", [
        "Managing the work in ClickUp",
        "Turning user stories into tickets",
        "Working with code: GitHub and your company repository",
        "Communicating clearly as a build team",
        "Team tools: Slack and Fathom",
        "Agile and sprints",
    ]),
    (5, "Quality with AI", "Use AI wisely: review what it writes, keep costs down and keep your data safe.", "Claude, Gemini", [
        "Using AI wisely: what to review",
        "AI inside your app: models, cost and hosting",
        "Clean code",
        "AI and security: injection, data leaks and secrets",
        "More AI tools: long tasks and text-to-UI",
    ]),
    (6, "Planning the architecture", "Plan how your app fits together before you build, so it keeps working as you grow.", "AWS", [
        "Who does what: frontend, mobile and backend",
        "Planning before you build",
        "One app or many services",
        "Architecture diagrams and caching",
        "Load balancers and scaling",
        "Doing work now or later: queues",
        "Domains, DNS and cloud regions",
    ]),
    (7, "Diagrams and data", "Draw how your app works and design the data it keeps.", "", [
        "Flowcharts and sequence diagrams",
        "Sign-in: tokens, cookies and state diagrams",
        "Designing your database",
        "Choosing a database and using a CDN",
    ]),
    (8, "Building with AI agents", "Plan first, then let an AI agent write the code while your team stays in charge.", "VS Code, Copilot, Claude", [
        "Choosing the right model, and why engineering beats vibe coding",
        "Plan first: let the agent understand your code",
        "Building the plan with an agent in VS Code",
    ]),
    (9, "Testing and going live", "Test it, put it online for your company, and keep it healthy.", "Postman, Git, GitHub, Vercel", [
        "Testing your endpoints",
        "APIs, servers and domains",
        "Handing off with Postman",
        "Unit, integration and end-to-end tests",
        "Git and GitHub basics",
        "Branches and pull requests",
        "Going live with Vercel and CI/CD",
        "Monitoring, and what comes next",
    ]),
]

WORKSHOPS = [
    dict(slug="team-training", name="Miller Team Training", is_featured=True,
         tagline="Train your non-technical team to build software for your own company, from the first idea to a live, tested app.",
         audience="Non-technical teams in operations, sales, HR and admin. No coding background needed.",
         format="9 modules, 46 lessons. Live sessions with your team, plus recordings to come back to.",
         outcome="Your team can plan, design, build, test and launch its own software, with AI agents doing the heavy lifting."),
    dict(slug="build-sprint", name="Miller Build Sprint",
         tagline="From idea to a live product in two days, on a real problem from your own team's work.",
         audience="Non-technical teams in operations, sales, HR and product. No coding needed.",
         format="Two days on-site, 8–20 people in teams of 3–4, in Egyptian Arabic or English.",
         outcome="Every team demos a live, tested solution it built itself for a real problem."),
    dict(slug="build-day", name="Miller Build Day",
         tagline="A one-day hackathon: working prototypes by evening.",
         audience="Any team that wants to see what AI can build for them, fast.",
         format="One day on-site, teams of 3–4.",
         outcome="Every team leaves with a working prototype."),
    dict(slug="free-sample", name="Free workshop sample",
         tagline="A free sample of the workshop, so your team can try it before booking.",
         audience="Any non-technical team curious about building its own solutions.",
         format="Online.",
         outcome="See how your team would turn a problem at work into a working solution."),
]

OFFERS = [
    ("Free sample", "A free workshop sample and a 30-minute intro call", "Free", ""),
    ("Miller Build Day", "One-day hackathon: your teams build working prototypes by evening", "On request", "day"),
    ("Miller Build Sprint", "Two-day workshop: every team builds and ships its own live app", "On request", "cohort"),
    ("Miller Studio", "A Miller coach works alongside your team for 4–8 weeks while your people build, deploy and test their own product", "On request", "project"),
    ("Miller Care", "Monthly office hours, code reviews and help whenever your team gets stuck", "On request", "month"),
]

STORIES = [
    dict(
        client="Falcon Shipping",
        industry="Shipping",
        badge="First client · Latest work",
        headline="A ship management system for the whole fleet",
        summary="Falcon Shipping's own team, not a software company, built a ship management system that brings reports, certificates, crew, stores, accounts and engineering plans for every ship into one place. Miller gave them the training and consulting to do it. It has now been updated as VESLINK: a new Arabic, English and Ukrainian interface, with sign-in by face recognition or a WhatsApp code.",
        how_we_helped="Training sessions for Falcon's team\nConsulting on what to build first and how\nReviews and guidance while the team built and launched it",
        url="https://falcon.nyf.app/login",
        image="/work/falcon-shipping.jpg",
    ),
]

class Command(BaseCommand):
    help = "Load website content from the company profile"

    @transaction.atomic
    def handle(self, *args, **options):
        for i, (slug, title, summary, example, icon) in enumerate(SERVICES):
            Service.objects.update_or_create(
                slug=slug, defaults=dict(title=title, summary=summary, example=example, icon=icon, order=i)
            )

        for i, data in enumerate(WORKSHOPS):
            slug = data.pop("slug")
            workshop, _ = Workshop.objects.update_or_create(
                slug=slug, defaults={"is_featured": False, **data, "order": i}
            )
            data["slug"] = slug
            if slug == "team-training":
                workshop.modules.all().delete()
                for j, (num, title, summary, tools, lessons) in enumerate(TRAINING_MODULES):
                    TrainingModule.objects.create(
                        workshop=workshop, number=num, title=title, summary=summary,
                        tools=tools, lessons="\n".join(lessons), order=j,
                    )
            if slug == "build-sprint":
                workshop.agenda.all().delete()
                for j, (day, title, desc, tools) in enumerate(SPRINT_AGENDA):
                    AgendaStep.objects.create(
                        workshop=workshop, day=day, title=title, description=desc, tools=tools, order=j
                    )

        for i, (name, desc, price, unit) in enumerate(OFFERS):
            Offer.objects.update_or_create(
                name=name, defaults=dict(description=desc, price=price, unit=unit, order=i)
            )


        for i, data in enumerate(STORIES):
            ClientStory.objects.update_or_create(client=data["client"], defaults={**data, "order": i})

        self.stdout.write(self.style.SUCCESS("Content loaded."))
