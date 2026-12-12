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

    class Meta:
        model = Project
        fields = ["id", "name", "team", "problem", "users", "outcome", "features", "data",
                  "stack", "host", "budget", "step", "created_at", "guide"]
        read_only_fields = ["id", "created_at"]
        extra_kwargs = {"problem": {"max_length": 1500}}

    def validate_features(self, value):
        return _clean_list(value, 8, 160)

    def validate_data(self, value):
        return _clean_list(value, 6, 40)

    def validate_step(self, value):
        if not 1 <= value <= len(guide.STEPS):
            raise serializers.ValidationError(f"Step is 1 to {len(guide.STEPS)}.")
        return value

    def get_guide(self, obj):
        return guide.build_guide(obj)
