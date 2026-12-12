"""Turns a company description into three ideas.

Gemini is used when GEMINI_API_KEY is set. Answers are cached, and any
failure (no key, quota, timeout, bad output) falls back to built-in ideas
so the visitor always gets a useful reply.
"""

import hashlib
import json
import logging
import re

import requests
from django.conf import settings
from django.core.cache import cache

log = logging.getLogger(__name__)

CACHE_SECONDS = 60 * 60 * 24 * 7

PROMPT = """You are Miller, the assistant of Miller Enterprise, a company in
Egypt that helps non-technical teams build their own software and AI agents
through hands-on workshops, and that also deploys, tests and runs private local
AI models.

Miller does not build software for clients. Miller teaches the client's own
team to build it, through workshops, training and consulting.

A visitor described their company below. Suggest exactly 3 practical, specific
things their own team could learn to build first with Miller's training. Each
idea should be something the team could build itself within weeks. Use simple words and no hype. Do not repeat
any private data from the description.

The ideas must be things a non-technical team can build itself with training; do not suggest
work for an IT department or engineers.

Reply only with JSON: {{"ideas": [{{"title": "...", "description": "...", "service": "build|deploy|test|workshop"}}]}}
Titles at most 8 words, descriptions at most 40 words.

Company description:
\"\"\"{description}\"\"\"
"""

# Keyword rules for the built-in fallback, checked in order.
RULES = [
    (r"clinic|hospital|doctor|patient|dental|pharma", [
        ("Appointment and reminder agent", "Your team learns to build an agent that books, confirms and reminds patients on WhatsApp, so reception spends less time on the phone.", "build"),
        ("Patient follow-up tracker", "Your front-desk team builds a simple app that tracks follow-ups and no-shows, so no patient falls through the cracks.", "build"),
    ]),
    (r"real estate|property|broker|apartment|\bunits?\b|compound", [
        ("Lead follow-up dashboard", "Your team builds one place for leads from Facebook, WhatsApp and calls, with an AI summary of what each buyer wants.", "build"),
        ("Listing writer agent", "Your agents learn to build a tool that turns unit details and photos into ready-to-post listings in Arabic and English.", "build"),
    ]),
    (r"shop|store|e-?commerce|online|order|delivery|retail", [
        ("WhatsApp order logger", "Your team learns to build an agent that reads WhatsApp orders, logs them in a sheet and sends the manager a daily summary.", "build"),
        ("Customer question bot, tested first", "Your team builds a support agent for common questions and learns to test it on real customer messages before launch.", "test"),
    ]),
    (r"factory|manufactur|plant|production|warehouse|inventory|distribut|logistic", [
        ("Stock and reorder dashboard", "Your team builds its own app that tracks stock levels and warns everyone before items run out.", "build"),
        ("Shift and maintenance log app", "Your supervisors replace paper logs with a simple app they build themselves in a Build Day.", "workshop"),
    ]),
    (r"\blaw\b|legal|contracts?\b|lawyer|law firm", [
        ("Contract deadline tracker", "Your admin team builds an app that tracks contract dates and renewals and reminds the right lawyer before each deadline.", "build"),
    ]),
    (r"\bhr\b|recruit|hiring|onboarding|leave requests|payroll", [
        ("HR request app", "Your HR team builds one place for leave, letters and equipment requests and learns to put it live on your subdomain.", "deploy"),
    ]),
    (r"\bsales\b|\bcrm\b|customers?\b|clients?\b", [
        ("Daily sales summary agent", "Your sales team learns to build an agent that gathers the day's deals and sends each manager a short summary.", "build"),
    ]),
]

GENERAL = [
    ("Miller Build Sprint for your team", "Two days where your own people turn a real problem from their work into a live, tested app.", "workshop"),
    ("Automate one repetitive report", "Your team learns to build an agent that prepares the report someone makes by hand every week.", "build"),
    ("Safe AI tools consultation", "We help you choose which AI tools are safe for your data and what your team should learn to build first.", "workshop"),
]


def _cache_key(description):
    normal = re.sub(r"\s+", " ", description.strip().lower())
    return "askmiller:" + hashlib.sha256(normal.encode()).hexdigest()


def _as_ideas(rows):
    return [{"title": t, "description": d, "service": s} for t, d, s in rows]


def fallback_ideas(description):
    text = description.lower()
    picked = []
    for pattern, ideas in RULES:
        if re.search(pattern, text):
            for idea in ideas:
                if idea not in picked:
                    picked.append(idea)
    for idea in GENERAL:
        if len(picked) >= 3:
            break
        picked.append(idea)
    return _as_ideas(picked[:3])


def _ask_gemini(description):
    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"{settings.GEMINI_MODEL}:generateContent"
    )
    response = requests.post(
        url,
        headers={"x-goog-api-key": settings.GEMINI_API_KEY},
        json={
            "contents": [{"parts": [{"text": PROMPT.format(description=description)}]}],
            "generationConfig": {"responseMimeType": "application/json", "temperature": 0.6},
        },
        timeout=20,
    )
    response.raise_for_status()
    text = response.json()["candidates"][0]["content"]["parts"][0]["text"]
    ideas = json.loads(text)["ideas"]
    clean = [
        {
            "title": str(i["title"])[:120],
            "description": str(i["description"])[:400],
            "service": str(i.get("service", "build"))[:20],
        }
        for i in ideas[:3]
    ]
    if len(clean) != 3:
        raise ValueError("Gemini did not return three ideas")
    return clean


def suggest(description):
    """Return (ideas, source)."""
    key = _cache_key(description)
    cached = cache.get(key)
    if cached:
        return cached, "cache"
    if settings.GEMINI_API_KEY:
        try:
            ideas = _ask_gemini(description)
            cache.set(key, ideas, CACHE_SECONDS)
            return ideas, "ai"
        except Exception:  # quota, expired key, network or bad JSON
            log.exception("Ask Miller: Gemini call failed, using built-in ideas")
    return fallback_ideas(description), "fallback"
