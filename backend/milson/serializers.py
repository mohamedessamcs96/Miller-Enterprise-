from rest_framework import serializers

from . import guide
from .models import Project


def _clean_list(value, max_items, max_len):
    items = [str(v).strip() for v in value if str(v).strip()]
    if not items:
        raise serializers.ValidationError("Add at least one.")
    if len(items) > max_items:
        raise serializers.ValidationError(f"Keep it to {max_items} for version 1.")
    if any(len(v) > max_len for v in items):
        raise serializers.ValidationError(f"Keep each one under {max_len} characters.")
    return items


class ProjectSerializer(serializers.ModelSerializer):
    guide = serializers.SerializerMethodField()
    owned = serializers.SerializerMethodField()
    mine = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = ["id", "name", "team", "problem", "users", "outcome", "features", "data",
                  "stack", "host", "budget", "step", "checks", "created_at", "updated_at",
                  "owned", "mine", "guide"]
        read_only_fields = ["id", "created_at", "updated_at"]
        extra_kwargs = {"problem": {"max_length": 1500}}

    def validate_features(self, value):
        return _clean_list(value, 8, 160)

    def validate_data(self, value):
        return _clean_list(value, 6, 40)

    def validate_step(self, value):
        if not 1 <= value <= len(guide.STEPS):
            raise serializers.ValidationError(f"Step is 1 to {len(guide.STEPS)}.")
        return value

    def validate_checks(self, value):
        if not isinstance(value, dict) or len(value) > 500:
            raise serializers.ValidationError("Checks must be a short list of ticked items.")
        if any(len(str(k)) > 60 or not isinstance(v, bool) for k, v in value.items()):
            raise serializers.ValidationError("Each check is a short name and true or false.")
        return {str(k): v for k, v in value.items() if v}

    def get_guide(self, obj):
        return guide.build_guide(obj)

    def get_owned(self, obj):
        return obj.owner_id is not None

    def get_mine(self, obj):
        user = getattr(self.context.get("request"), "user", None)
        return bool(user and user.is_authenticated and obj.owner_id == user.id)


class ProjectSummarySerializer(serializers.ModelSerializer):
    """A project in "My projects": where the team is, without the whole guide."""

    step_title = serializers.SerializerMethodField()
    checked = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = ["id", "name", "step", "step_title", "checked", "created_at", "updated_at"]

    def get_step_title(self, obj):
        return guide.STEPS[obj.step - 1]["title"]

    def get_checked(self, obj):
        return sum(1 for v in (obj.checks or {}).values() if v)
