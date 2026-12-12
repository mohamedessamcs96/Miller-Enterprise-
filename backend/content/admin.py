from django.contrib import admin

from .models import AgendaStep, ClientStory, Offer, Service, TrainingModule, Workshop


class OrderedAdmin(admin.ModelAdmin):
    list_editable = ["order", "is_published"]


@admin.register(Service)
class ServiceAdmin(OrderedAdmin):
    list_display = ["title", "slug", "order", "is_published"]
    prepopulated_fields = {"slug": ["title"]}


class ModuleInline(admin.StackedInline):
    model = TrainingModule
    extra = 0


class AgendaInline(admin.TabularInline):
    model = AgendaStep
    extra = 0


@admin.register(Workshop)
class WorkshopAdmin(OrderedAdmin):
    list_display = ["name", "is_featured", "order", "is_published"]
    prepopulated_fields = {"slug": ["name"]}
    inlines = [ModuleInline, AgendaInline]


@admin.register(Offer)
class OfferAdmin(OrderedAdmin):
    list_display = ["name", "price", "unit", "order", "is_published"]


@admin.register(ClientStory)
class ClientStoryAdmin(OrderedAdmin):
    list_display = ["client", "industry", "badge", "order", "is_published"]
