from django.contrib import admin

from .models import Project


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ["name", "owner", "step", "stack", "host", "budget", "updated_at"]
    list_filter = ["step", "stack", "host", "budget"]
    search_fields = ["name", "team", "problem", "owner__email"]
    raw_id_fields = ["owner"]
    readonly_fields = ["id", "created_at", "updated_at"]
