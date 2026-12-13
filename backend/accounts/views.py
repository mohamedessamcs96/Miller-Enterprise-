from django.contrib.auth import authenticate, get_user_model
from django.db.models import Q
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from milson.serializers import ProjectSummarySerializer

from .serializers import LoginSerializer, user_data

User = get_user_model()


def _signed_in(user, code=status.HTTP_200_OK):
    token, _ = Token.objects.get_or_create(user=user)
    return Response({"token": token.key, "user": user_data(user)}, status=code)


class LoginView(APIView):
    """Sign in with the email or username from the admin. Accounts are only made in the admin."""

    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth"

    def post(self, request):
        data = LoginSerializer(data=request.data)
        data.is_valid(raise_exception=True)
        login = data.validated_data["login"].strip()
        match = User.objects.filter(Q(username__iexact=login) | Q(email__iexact=login)).order_by("id").first()
        user = match and authenticate(request, username=match.username, password=data.validated_data["password"])
        if not user:
            raise ValidationError({"detail": "That email or username and password don't match. Try again."})
        return _signed_in(user)


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        Token.objects.filter(user=request.user).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class MeView(APIView):
    """The signed-in person and their Milson projects, with progress."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        projects = request.user.projects.order_by("-updated_at")
        return Response({"user": user_data(request.user),
                         "projects": ProjectSummarySerializer(projects, many=True).data})
