"""Turn one sentence ("a food delivery app like Talabat") into a project draft.

With GEMINI_API_KEY set, Gemini fills in users, features and data from the
sentence. Without a key, or if Gemini fails, a matching template is used, so
the visitor always gets a useful plan.
"""

import json
import logging
import re

import requests
from django.conf import settings

log = logging.getLogger(__name__)

# Real-world examples, shown as starting points in the chat.
EXAMPLES = [
    "A food delivery app like Talabat",
    "Live ship tracking for our shipping company",
    "Stock and orders for our 3 shops",
    "Homework and grades for our school",
]

TEMPLATES = [
    (r"food|restaurant|deliver|talabat|meal|kitchen|cafe|coffee|grocer", {
        "name": "QuickBite",
        "team": "A restaurant group",
        "problem": "Orders come in by phone and WhatsApp, some get lost, and customers keep calling to ask where their food is.",
        "users": "Customer, Kitchen worker, Delivery driver, Branch manager",
        "outcome": "Every order is tracked from the kitchen to the door and arrives hot, on time.",
        "features": [
            "Browse the menu and place an order",
            "Track the order live, from kitchen to door",
            "Show new orders on a kitchen screen",
            "Assign each order to a free driver",
            "Rate the food and the delivery",
        ],
        "data": ["Restaurant", "MenuItem", "Order", "Driver", "Customer"],
    }),
    (r"ship|vessel|port|cargo|container|logistic|freight|parcel|courier|shipment|truck|fleet", {
        "name": "ShipTrack",
        "team": "Operations at a shipping company",
        "problem": "Ship positions and delays live in emails and spreadsheets, so the team finds out about problems too late.",
        "users": "Operations officer, Port agent, Manager",
        "outcome": "Everyone sees where every ship is, and late ships are flagged the same hour.",
        "features": [
            "Log each ship's position and status",
            "See all ships on one dashboard",
            "Get an alert when a ship is running late",
            "Attach documents to each voyage",
            "Export a weekly report for management",
        ],
        "data": ["Ship", "Voyage", "Port", "Document", "Alert"],
    }),
    (r"shop|store|stock|inventory|warehouse|retail|product|sell|e-?commerce|branch", {
        "name": "StockSmart",
        "team": "A retail team with several branches",
        "problem": "Stock is counted by hand, best sellers run out, and nobody knows which branch has what.",
        "users": "Branch staff, Store manager, Owner",
        "outcome": "Each branch sees its stock live and reorders before anything runs out.",
        "features": [
            "Add products and scan stock in and out",
            "See stock per branch on one screen",
            "Get a warning when a product is running low",
            "Move stock between branches",
            "See this week's best sellers",
        ],
        "data": ["Product", "Branch", "StockMove", "Supplier", "Sale"],
    }),
    (r"school|student|course|teacher|class|training|learn|exam|homework|grade", {
        "name": "ClassTrack",
        "team": "Teachers at a school",
        "problem": "Homework and grades are on paper and in WhatsApp groups, so parents and teachers miss things.",
        "users": "Teacher, Student, Parent, School admin",
        "outcome": "Every student, parent and teacher sees homework and grades in one place, on time.",
        "features": [
            "Post homework with a due date",
            "Hand in homework as a photo or file",
            "Give grades and short feedback",
            "Show parents their child's progress",
            "Remind students before a due date",
        ],
        "data": ["Student", "Class", "Homework", "Submission", "Grade"],
    }),
    (r"\bhr\b|employee|leave|vacation|hiring|recruit|staff|attendance|payroll", {
        "name": "TeamDesk",
        "team": "An HR team",
        "problem": "Leave requests and approvals go by email, and nobody knows who is off this week.",
        "users": "Employee, Team lead, HR officer",
        "outcome": "Requests are approved in a day and everyone can see who is in and who is off.",
        "features": [
            "Request leave with dates and a reason",
            "Approve or decline a request",
            "See a team calendar of who is off",
            "Track each person's leave balance",
            "Export a monthly HR report",
        ],
        "data": ["Employee", "Team", "LeaveRequest", "Approval", "Balance"],
    }),
]

GENERIC_FEATURES = [
    "Add a new request in under a minute",
    "See every open request on one dashboard",
    "Update a request's status as work moves on",
    "Get notified when something needs you",
    "Export a weekly report",
]

PROMPT = """Turn this software idea into a small first version for a non-technical team.
Idea: "{idea}"

Answer with JSON only, with these keys:
- name: a short product name (1-2 words, no quotes)
- team: who the team is, e.g. "A restaurant group"
- problem: what is slow, manual or messy today, 1-2 plain sentences
- users: who uses it, 2-4 roles, comma separated
- outcome: what is better when it works, 1 sentence
- features: 4-6 must-have features, each starting with a verb, under 80 characters
- data: 3-5 things it keeps track of, each one or two words in CamelCase, e.g. "Order", "MenuItem"
Keep it to version 1: no payments, logins or AI unless the idea needs them. Write in the idea's language."""


def _template(idea):
    text = idea.lower()
    for pattern, fields in TEMPLATES:
        if re.search(pattern, text):
            return dict(fields, features=list(fields["features"]), data=list(fields["data"]))
    words = re.findall(r"[A-Za-z؀-ۿ]+", idea)
    name = " ".join(w.capitalize() for w in words[:2]) or "My app"
    return {
        "name": name[:40],
        "team": "",
        "problem": idea,
        "users": "Team member, Manager",
        "outcome": "The work is faster and nothing gets lost.",
        "features": list(GENERIC_FEATURES),
        "data": ["Request", "Person", "StatusUpdate"],
    }


def _ask_gemini(idea):
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.GEMINI_MODEL}:generateContent"
    response = requests.post(
        url,
        headers={"x-goog-api-key": settings.GEMINI_API_KEY},
        json={
            "contents": [{"role": "user", "parts": [{"text": PROMPT.format(idea=idea)}]}],
            "generationConfig": {
                "temperature": 0.4, "maxOutputTokens": 2048, "responseMimeType": "application/json",
                "thinkingConfig": {"thinkingLevel": "low"},
            },
        },
        timeout=25,
    )
    response.raise_for_status()
    parts = response.json()["candidates"][0]["content"]["parts"]
    data = json.loads("".join(p.get("text", "") for p in parts if not p.get("thought")))
    clean = lambda v, n: str(v).strip()[:n]  # noqa: E731
    draft = {
        "name": clean(data["name"], 60),
        "team": clean(data.get("team", ""), 160),
        "problem": clean(data["problem"], 1500),
        "users": clean(data["users"], 200),
        "outcome": clean(data["outcome"], 240),
        "features": [clean(f, 160) for f in data["features"] if str(f).strip()][:6],
        "data": [re.sub(r"[^\w]", "", str(d))[:40] for d in data["data"] if str(d).strip()][:5],
    }
    if not (draft["name"] and draft["features"] and draft["data"]):
        raise ValueError("incomplete draft")
    return draft


def draft(idea):
    """Return (fields for a Project, source) for one sentence."""
    if settings.GEMINI_API_KEY:
        try:
            return _ask_gemini(idea), "ai"
        except Exception:  # quota, network, bad JSON
            log.exception("Milson: Gemini draft failed, using a template")
    return _template(idea), "template"
