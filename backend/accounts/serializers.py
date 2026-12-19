from rest_framework import serializers


def user_data(user):
    return {"name": user.first_name or user.username.split("@")[0], "email": user.email, "staff": user.is_staff}


class LoginSerializer(serializers.Serializer):
    login = serializers.CharField(max_length=150, help_text="Email or username")
    password = serializers.CharField(write_only=True, max_length=128)
