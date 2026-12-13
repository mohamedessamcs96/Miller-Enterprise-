from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

User = get_user_model()


def user_data(user):
    return {"name": user.first_name or user.email.split("@")[0], "email": user.email}


class RegisterSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=80)
    email = serializers.EmailField(max_length=150)
    password = serializers.CharField(min_length=8, max_length=128, write_only=True)

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("There's already an account with this email. Sign in instead.")
        return value

    def validate(self, attrs):
        candidate = User(username=attrs["email"], email=attrs["email"], first_name=attrs["name"])
        try:
            validate_password(attrs["password"], candidate)
        except DjangoValidationError as err:  # Django's password rules, shown under the password field
            raise serializers.ValidationError({"password": list(err.messages)})
        return attrs

    def create(self, validated):
        return User.objects.create_user(
            username=validated["email"], email=validated["email"],
            password=validated["password"], first_name=validated["name"].strip(),
        )


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
