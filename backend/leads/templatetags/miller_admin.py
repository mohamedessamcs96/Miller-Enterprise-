from django import template
from django.utils import timezone

from leads.models import BookingRequest

register = template.Library()


@register.simple_tag
def upcoming_calls(limit=6):
    return list(
        BookingRequest.objects.filter(slot_start__gte=timezone.now()).exclude(status="closed").order_by("slot_start")[:limit]
    )
