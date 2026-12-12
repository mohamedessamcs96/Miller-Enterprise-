from django.contrib import admin

from .models import AskMillerQuery


@admin.register(AskMillerQuery)
class AskMillerQueryAdmin(admin.ModelAdmin):
    list_display = ["short_description", "email", "source", "created_at"]
    list_filter = ["source"]
    search_fields = ["description", "email"]
    readonly_fields = ["id", "description", "ideas", "source", "created_at"]

    @admin.display(description="Description")
    def short_description(self, obj):
        return obj.description[:80]
