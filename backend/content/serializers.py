from rest_framework import serializers

from .models import AgendaStep, ClientStory, Offer, Service, TrainingModule, Workshop


class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = ["slug", "title", "summary", "example", "icon"]


class AgendaStepSerializer(serializers.ModelSerializer):
    class Meta:
        model = AgendaStep
        fields = ["day", "title", "description", "tools"]


class TrainingModuleSerializer(serializers.ModelSerializer):
    lessons = serializers.SerializerMethodField()
    tools = serializers.SerializerMethodField()

    class Meta:
        model = TrainingModule
        fields = ["number", "title", "summary", "lessons", "tools"]

    def get_lessons(self, obj):
        return [line.strip() for line in obj.lessons.splitlines() if line.strip()]

    def get_tools(self, obj):
        return [t.strip() for t in obj.tools.split(",") if t.strip()]


class WorkshopSerializer(serializers.ModelSerializer):
    agenda = serializers.SerializerMethodField()
    modules = serializers.SerializerMethodField()

    class Meta:
        model = Workshop
        fields = ["slug", "name", "tagline", "audience", "format", "outcome", "is_featured", "sample_url", "agenda", "modules"]

    def get_agenda(self, obj):
        steps = obj.agenda.filter(is_published=True)
        return AgendaStepSerializer(steps, many=True).data

    def get_modules(self, obj):
        return TrainingModuleSerializer(obj.modules.filter(is_published=True), many=True).data


class OfferSerializer(serializers.ModelSerializer):
    class Meta:
        model = Offer
        fields = ["id", "name", "description", "price", "unit"]


class ClientStorySerializer(serializers.ModelSerializer):
    how_we_helped = serializers.SerializerMethodField()

    class Meta:
        model = ClientStory
        fields = ["id", "client", "industry", "headline", "summary", "how_we_helped", "url", "image", "badge"]

    def get_how_we_helped(self, obj):
        return [line.strip() for line in obj.how_we_helped.splitlines() if line.strip()]
