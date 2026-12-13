from django.contrib.auth import authenticate
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from milson.serializers import ProjectSummarySerializer

from .serializers import LoginSerializer, RegisterSerializer, user_data


def _signed_in(user, code=status.HTTP_200_OK):
    token, _ = Token.objects.get_or_create(user=user)
    return Response({"token": token.key, "user": user_data(user)}, status=code)


class RegisterView(APIView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth"

    def post(self, request):
        data = RegisterSerializer(data=request.data)
        data.is_valid(raise_exception=True)
        return _signed_in(data.save(), status.HTTP_201_CREATED)


class LoginView(APIView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth"

    def post(self, request):
        data = LoginSerializer(data=request.data)
        data.is_valid(raise_exception=True)
        user = authenticate(request, username=data.validated_data["email"].strip().lower(),
                            password=data.validated_data["password"])
        if not user:
            raise ValidationError({"detail": "That email and password don't match. Try again."})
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
