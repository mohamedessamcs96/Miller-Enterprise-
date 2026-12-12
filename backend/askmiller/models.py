import uuid

from django.db import models


class AskMillerQuery(models.Model):
    """A visitor's company description and the ideas Miller suggested."""

    SOURCE_CHOICES = [("ai", "Gemini"), ("cache", "Cached answer"), ("fallback", "Built-in ideas")]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    description = models.TextField()
    ideas = models.JSONField(default=list)
    source = models.CharField(max_length=10, choices=SOURCE_CHOICES)
    email = models.EmailField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name_plural = "Ask Miller queries"

    def __str__(self):
        return self.description[:60]
