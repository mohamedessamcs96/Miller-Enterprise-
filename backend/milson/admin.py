from django.contrib import admin

from .models import Project


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ["name", "team", "step", "stack", "host", "budget", "created_at"]
    list_filter = ["step", "stack", "host", "budget"]
    search_fields = ["name", "team", "problem"]
    readonly_fields = ["id", "created_at", "updated_at"]
