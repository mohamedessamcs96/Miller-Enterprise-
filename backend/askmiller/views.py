from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from . import engine
from .models import AskMillerQuery
from .serializers import AskSerializer, EmailSerializer

LIMIT_MESSAGE = (
    "You've used today's free questions. Book a free 30-minute call and "
    "we'll look at your team's work together."
)


class AskView(APIView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "askmiller"

    def throttled(self, request, wait):
        # Friendly fixed message instead of DRF's default.
        from rest_framework.exceptions import Throttled

        raise Throttled(wait=wait, detail=LIMIT_MESSAGE)

    def post(self, request):
        data = AskSerializer(data=request.data)
        data.is_valid(raise_exception=True)
        description = data.validated_data["description"]
        ideas, source = engine.suggest(description)
        query = AskMillerQuery.objects.create(description=description, ideas=ideas, source=source)
        return Response({"id": str(query.id), "ideas": ideas, "source": source}, status=status.HTTP_201_CREATED)


class SendIdeasView(APIView):
    """Visitor leaves an email to receive the ideas."""

    def post(self, request, pk):
        query = get_object_or_404(AskMillerQuery, pk=pk)
        data = EmailSerializer(data=request.data)
        data.is_valid(raise_exception=True)
        query.email = data.validated_data["email"]
        query.save(update_fields=["email"])
        return Response({"ok": True})
