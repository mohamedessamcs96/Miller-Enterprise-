"""Website content that the team edits in the Django admin."""

from django.db import models


class Ordered(models.Model):
    order = models.PositiveSmallIntegerField(default=0)
    is_published = models.BooleanField(default=True)

    class Meta:
        abstract = True
        ordering = ["order", "id"]


class Service(Ordered):
    slug = models.SlugField(unique=True)
    title = models.CharField(max_length=120)
    summary = models.TextField()
    example = models.TextField(blank=True)
    icon = models.CharField(max_length=40, default="spark", help_text="Icon key used by the frontend")

    class Meta(Ordered.Meta):
        pass

    def __str__(self):
        return self.title


class Workshop(Ordered):
    slug = models.SlugField(unique=True)
    name = models.CharField(max_length=120)
    tagline = models.CharField(max_length=200)
    audience = models.TextField(blank=True)
    format = models.TextField(blank=True)
    outcome = models.TextField(blank=True)
    is_featured = models.BooleanField(default=False)
    sample_url = models.URLField(blank=True, help_text="Link to the free workshop sample (video or page)")

    class Meta(Ordered.Meta):
        pass

    def __str__(self):
        return self.name


class AgendaStep(Ordered):
    workshop = models.ForeignKey(Workshop, related_name="agenda", on_delete=models.CASCADE)
    day = models.PositiveSmallIntegerField(default=1)
    title = models.CharField(max_length=120)
    description = models.TextField()
    tools = models.CharField(max_length=120, blank=True)

    class Meta(Ordered.Meta):
        pass

    def __str__(self):
        return f"{self.workshop} · {self.title}"


class TrainingModule(Ordered):
    """One module of a training program, with its lessons (one per line)."""

    workshop = models.ForeignKey(Workshop, related_name="modules", on_delete=models.CASCADE)
    number = models.PositiveSmallIntegerField()
    title = models.CharField(max_length=120)
    summary = models.TextField()
    lessons = models.TextField(help_text="One lesson per line")
    tools = models.CharField(max_length=200, blank=True, help_text="Comma separated, e.g. Figma, Claude")

    class Meta(Ordered.Meta):
        pass

    def __str__(self):
        return f"{self.number:02d} · {self.title}"


class Offer(Ordered):
    """One step of the 'start free, then grow together' ladder."""

    name = models.CharField(max_length=120)
    description = models.TextField()
    price = models.CharField(max_length=60, help_text='e.g. "Free" or "EGP 15,000"')
    unit = models.CharField(max_length=40, blank=True, help_text='e.g. "day", "cohort"')

    class Meta(Ordered.Meta):
        pass

    def __str__(self):
        return self.name


class ClientStory(Ordered):
    """A non-technical team that built its own solution with Miller's training and consulting."""

    client = models.CharField(max_length=120)
    industry = models.CharField(max_length=120, blank=True)
    headline = models.CharField(max_length=200)
    summary = models.TextField()
    how_we_helped = models.TextField(blank=True, help_text="One item per line")
    url = models.URLField(blank=True, help_text="Link to the app the team built")
    image = models.CharField(max_length=200, blank=True, help_text="Screenshot path served by the website, e.g. /work/falcon-shipping.jpg")
    badge = models.CharField(max_length=60, blank=True, help_text='e.g. "First client · Latest work"')

    class Meta(Ordered.Meta):
        verbose_name_plural = "Client stories"

    def __str__(self):
        return self.client
