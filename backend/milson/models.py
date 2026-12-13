import uuid

from django.conf import settings
from django.db import models


class Project(models.Model):
    """A team's software project, guided step by step by Milson."""

    STACKS = [("django", "Django (Python)"), ("nextjs", "Next.js (JavaScript)")]
    HOSTS = [("pythonanywhere", "PythonAnywhere"), ("vercel", "Vercel"), ("railway", "Railway")]
    BUDGETS = [("free", "Free tools only"), ("paid", "Paid tools are fine")]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=120)
    team = models.CharField(max_length=160, blank=True, help_text="Who the team is, e.g. 'Operations at a shipping company'.")
    problem = models.TextField(help_text="What is slow, manual or messy today.")
    users = models.CharField(max_length=200, help_text="Who will use it, comma separated.")
    outcome = models.CharField(max_length=240, help_text="What success looks like.")
    features = models.JSONField(default=list, help_text="Must-have features, one sentence each.")
    data = models.JSONField(default=list, help_text="Things the system keeps track of, e.g. Ship, Report.")
    stack = models.CharField(max_length=20, choices=STACKS, default="django")
    host = models.CharField(max_length=20, choices=HOSTS, default="pythonanywhere")
    budget = models.CharField(max_length=10, choices=BUDGETS, default="free")
    step = models.PositiveSmallIntegerField(default=1, help_text="Last step the team reached (1-7).")
    email = models.EmailField(blank=True)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL,
                              related_name="projects", help_text="Empty for a visitor who has not signed up yet.")
    checks = models.JSONField(default=dict, blank=True, help_text="Ticked items in the guide, for progress tracking.")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.name
