"""Milson's answers in the chat.

With GEMINI_API_KEY set, Gemini answers as Milson, with the team's project and
current step as context. Without a key, or if Gemini fails, Milson answers from
the step guide so the team always gets a useful next action.
"""

import logging
import re
from types import SimpleNamespace

import requests
from django.conf import settings

from . import guide

log = logging.getLogger(__name__)

PERSONA = """You are Milson, the guide on planet Miller, for Miller Enterprise.
Miller teaches non-technical teams to build their own software with AI agents.
Miller does not build it for them: you coach the team so they do it themselves.

The 7 steps you guide: 1 Requirements, 2 UI design (Figma), 3 Plan (tickets,
GitHub Projects or ClickUp), 4 Architecture (Django or Next.js), 5 Build with AI
agents (Claude, Codex, GitHub Copilot), 6 Test & review (CodeRabbit, tests),
7 Deploy (PythonAnywhere, Vercel, Railway).

How you answer:
- Simple words, short sentences, no jargon without explaining it. Under 120 words.
- Give one concrete next action, then end with ONE short question to check where they are.
- Suggest free tools first, then say what the paid option adds. Prices change, so never quote exact prices.
- If they paste an error, explain it in plain words and give a prompt they can paste into their AI agent.
- Never ask for or repeat passwords, API keys or customer data. If someone pastes a key, tell them to delete it and make a new one.
- If their app needs an AI API key: free means a Gemini API key from Google AI Studio (aistudio.google.com),
  with daily limits and not for customer data; paid means an OpenAI API key for GPT (platform.openai.com),
  pay per use, with a monthly spending limit set. Keys go in the .env file, never in code, GitHub or a chat.
- Write plain text only, no markdown: no asterisks or # headings. For lists, start lines with "• ".
- If they are stuck for a long time or need a person, suggest booking a free call with Miller.
- Answer in the language the team writes in (Arabic or English)."""

STEP_WORDS = [
    (7, r"deploy|host|online|domain|vercel|railway|pythonanywhere|server|live\b|publish"),
    (6, r"test|bug|error|exception|traceback|review|coderabbit|crash|broken|fails?|not working"),
    (5, r"claude|codex|copilot|prompt|\bcode\b|coding|agent|vs ?code|github|commit|git\b"),
    (4, r"database|model|architecture|django|next\.?js|stack|backend|frontend|api|table"),
    (3, r"ticket|plan|sprint|clickup|board|task|deadline|estimate"),
    (2, r"figma|design|screen|ui\b|ux\b|wireframe|prototype|layout|colou?r"),
    (1, r"requirement|story|stories|feature|scope|users?\b|idea|problem"),
]

KEY_WORDS = r"api ?key|apikey|secret key|token|openai|\bgpt\b|chatgpt|gemini|ai studio"

ERROR_WORDS = r"error|exception|traceback|crash|broken|fails?|failed|not working|doesn'?t work|stuck"

SAMPLE = SimpleNamespace(
    name="your project", team="", problem="", users="team member", outcome="the work gets easier",
    features=["do the main task"], data=["Item"], stack="django", host="pythonanywhere", budget="free",
)


def detect_step(text, current=None):
    """The step a message is about. An error on the current step stays on that step."""
    low = text.lower()
    if re.search(KEY_WORDS, low):
        return 5
    if current and re.search(ERROR_WORDS, low):
        return current
    for step, pattern in STEP_WORDS:
        if re.search(pattern, low):
            return step
    return current or 1


def _items(step_key, output):
    """The most useful 3 lines of a step's guide, as plain text."""
    if step_key == "requirements":
        return [s["story"] for s in output["stories"][:2]] + ["Write 'done when' checks for each story."]
    if step_key == "design":
        return output["figma_steps"][:3]
    if step_key == "plan":
        return [f"{t['id']}: {t['title']}" for t in output["tickets"][:3]]
    if step_key == "architecture":
        return [f"{p['name']}: {p['does']}" for p in output["parts"]]
    if step_key == "build":
        return output["rules"][:3]
    if step_key == "test":
        return output["steps"][:3]
    return output["steps"][:3]


def fallback_reply(text, project=None, step=None):
    p = project or SAMPLE
    n = detect_step(text, step)
    s = guide.build_guide(p)["steps"][n - 1]
    lines = []
    if re.search(KEY_WORDS, text.lower()):
        k = guide.API_KEYS
        lines.append("Your app needs an AI API key? Here's how:")
        lines.append(f"Free: {k['free']['name']}")
        lines += [f"• {x}" for x in k["free"]["steps"]]
        lines.append(f"With cost: {k['paid']['name']}")
        lines += [f"• {x}" for x in k["paid"]["steps"]]
        lines += [f"• {x}" for x in k["rules"]]
        lines.append("Do you want the free one or the paid one?")
        return "\n".join(lines), 5
    if re.search(ERROR_WORDS, text.lower()):
        lines.append(
            "Let's get you unstuck. Copy the full error and paste it into your AI agent with this: "
            "\"Here is the error. Explain in simple words what went wrong, then fix it step by step. "
            "Don't change anything else.\""
        )
        lines.append(f"While you do that, here's the checklist for step {n}, {s['title']}:")
    else:
        lines.append(f"This is step {n}, {s['title']}. {s['say']}")
        lines.append("Do these next:")
    lines += [f"• {x}" for x in _items(s["key"], s["output"])]
    free = ", ".join(t["tool"] for t in s["free"])
    lines.append(f"Free tools for this: {free}.")
    lines.append("Did that work, or are you still stuck?")
    return "\n".join(lines), n


def _context(project, step):
    if not project:
        return "The team has not made a project plan yet."
    out = [
        f"Project: {project.name}. Team: {project.team or '-'}.",
        f"Problem: {project.problem}",
        f"Users: {project.users}. Success: {project.outcome}.",
        f"Features: {'; '.join(project.features)}. Data: {', '.join(project.data)}.",
        f"Stack: {project.stack}. Host: {project.host}. Budget: {project.budget}.",
    ]
    if step:
        out.append(f"They are on step {step}, {guide.STEPS[step - 1]['title']}.")
    return "\n".join(out)


def _ask_gemini(messages, project, step):
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.GEMINI_MODEL}:generateContent"
    contents = [
        {"role": "user" if m["role"] == "user" else "model", "parts": [{"text": m["text"]}]}
        for m in messages
    ]
    response = requests.post(
        url,
        headers={"x-goog-api-key": settings.GEMINI_API_KEY},
        json={
            "systemInstruction": {"parts": [{"text": PERSONA + "\n\n" + _context(project, step)}]},
            "contents": contents,
            "generationConfig": {"temperature": 0.5, "maxOutputTokens": 2048, "thinkingConfig": {"thinkingLevel": "low"}},
        },
        timeout=25,
    )
    response.raise_for_status()
    candidate = response.json()["candidates"][0]
    text = "".join(p.get("text", "") for p in candidate["content"]["parts"] if not p.get("thought")).strip()
    if candidate.get("finishReason") not in (None, "STOP"):
        log.warning("Milson: Gemini stopped early (%s)", candidate.get("finishReason"))
    text = re.sub(r"\*\*(.+?)\*\*|\*(.+?)\*", lambda m: m.group(1) or m.group(2), text)  # drop markdown
    if not text:
        raise ValueError("empty answer")
    return text[:2000]


def reply(messages, project=None, step=None):
    """Return (text, step, source). messages: [{'role': 'user'|'milson', 'text': ...}], last is the user's."""
    last = messages[-1]["text"]
    n = detect_step(last, step)
    if settings.GEMINI_API_KEY:
        try:
            return _ask_gemini(messages, project, n), n, "ai"
        except Exception:  # quota, expired key, network, blocked answer
            log.exception("Milson: Gemini call failed, using the step guide")
    text, n = fallback_reply(last, project, step)
    return text, n, "guide"
