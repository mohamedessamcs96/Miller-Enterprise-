"""The team's dashboard: one place to see calls, plans and accounts, and to make accounts.

Only staff (the admin) can use these endpoints. Accounts made here are never staff.
"""

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db.models import Count, Q
from django.utils import timezone
from rest_framework import generics, serializers
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from askmiller.models import AskMillerQuery
from leads.models import BookingRequest
from milson.models import Project

User = get_user_model()


class BookingRow(serializers.ModelSerializer):
    interest_label = serializers.CharField(source="get_interest_display", read_only=True)
    status_label = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = BookingRequest
        fields = ["id", "name", "email", "phone", "company", "team_size", "interest", "interest_label",
                  "message", "preferred_language", "slot_start", "meet_link", "invite_sent",
                  "status", "status_label", "notes", "created_at"]
        read_only_fields = [f for f in fields if f not in ("status", "notes")]


class ProjectRow(serializers.ModelSerializer):
    owner = serializers.SerializerMethodField()
    checked = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = ["id", "name", "team", "problem", "step", "owner", "email", "checked", "created_at", "updated_at"]

    def get_owner(self, obj):
        return obj.owner.email or obj.owner.username if obj.owner else ""

    def get_checked(self, obj):
        return sum(1 for v in (obj.checks or {}).values() if v)


class IdeaRow(serializers.ModelSerializer):
    class Meta:
        model = AskMillerQuery
        fields = ["id", "description", "ideas", "source", "email", "created_at"]


class UserRow(serializers.ModelSerializer):
    name = serializers.CharField(source="first_name", read_only=True)
    projects = serializers.IntegerField(source="project_count", read_only=True)

    class Meta:
        model = User
        fields = ["id", "name", "email", "username", "is_active", "is_staff", "last_login", "date_joined", "projects"]


class NewUser(serializers.Serializer):
    name = serializers.CharField(max_length=150)
    email = serializers.EmailField(max_length=254)
    password = serializers.CharField(write_only=True, max_length=128)

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(Q(email__iexact=value) | Q(username__iexact=value)).exists():
            raise serializers.ValidationError("There is already an account with this email.")
        return value

    def validate_password(self, value):
        try:
            validate_password(value)
        except DjangoValidationError as e:
            raise serializers.ValidationError(list(e.messages))
        return value


class UserChange(serializers.Serializer):
    name = serializers.CharField(max_length=150, required=False)
    is_active = serializers.BooleanField(required=False)
    password = serializers.CharField(write_only=True, max_length=128, required=False)

    def validate_password(self, value):
        return NewUser().validate_password(value)


def users():
    return User.objects.annotate(project_count=Count("projects")).order_by("-date_joined")


class Overview(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        now = timezone.now()
        upcoming = BookingRequest.objects.filter(slot_start__gte=now).exclude(status="closed").order_by("slot_start")
        return Response({
            "new_calls": BookingRequest.objects.filter(status="new").count(),
            "calls": BookingRequest.objects.count(),
            "projects": Project.objects.count(),
            "accounts": User.objects.filter(is_staff=False).count(),
            "ideas": AskMillerQuery.objects.count(),
            "upcoming": BookingRow(upcoming[:5], many=True).data,
        })


class Bookings(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = BookingRow
    queryset = BookingRequest.objects.all()
    pagination_class = None


class BookingChange(generics.UpdateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = BookingRow
    queryset = BookingRequest.objects.all()
    http_method_names = ["patch"]


class Projects(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = ProjectRow
    queryset = Project.objects.select_related("owner").order_by("-updated_at")
    pagination_class = None


class Ideas(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = IdeaRow
    queryset = AskMillerQuery.objects.all()[:200]
    pagination_class = None


class Accounts(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        return Response(UserRow(users(), many=True).data)

    def post(self, request):
        data = NewUser(data=request.data)
        data.is_valid(raise_exception=True)
        v = data.validated_data
        user = User.objects.create_user(username=v["email"], email=v["email"], password=v["password"],
                                        first_name=v["name"].strip())
        return Response(UserRow(users().get(pk=user.pk)).data, status=201)


class AccountChange(APIView):
    permission_classes = [IsAdminUser]

    def patch(self, request, pk):
        user = generics.get_object_or_404(User, pk=pk, is_staff=False)  # staff are managed in the Django admin
        data = UserChange(data=request.data)
        data.is_valid(raise_exception=True)
        v = data.validated_data
        if "name" in v:
            user.first_name = v["name"].strip()
        if "is_active" in v:
            user.is_active = v["is_active"]
        if "password" in v:
            user.set_password(v["password"])
        user.save()
        if not user.is_active or "password" in v:
            user.auth_token.delete() if hasattr(user, "auth_token") else None  # sign them out everywhere
        return Response(UserRow(users().get(pk=user.pk)).data)
