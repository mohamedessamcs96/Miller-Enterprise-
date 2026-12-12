from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework import generics, serializers
from rest_framework.exceptions import Throttled
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.throttling import ScopedRateThrottle

from . import chat, guide
from .models import Project
from .serializers import ProjectSerializer


class ProjectCreateView(generics.CreateAPIView):
    """Start a project. The id in the response is the team's private link."""

    serializer_class = ProjectSerializer
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "milson"


class ProjectDetailView(generics.RetrieveUpdateAPIView):
    """Anyone with the link can open and update the project (no delete)."""

    queryset = Project.objects.all()
    serializer_class = ProjectSerializer
    http_method_names = ["get", "patch", "head", "options"]


def manifest_view(request, pk):
    project = get_object_or_404(Project, pk=pk)
    response = HttpResponse(guide.manifest(project), content_type="text/markdown; charset=utf-8")
    response["Content-Disposition"] = f'attachment; filename="{guide.filename(project)}"'
    return response


class ChatMessage(serializers.Serializer):
    role = serializers.ChoiceField(choices=["user", "milson"])
    text = serializers.CharField(max_length=4000)


class ChatSerializer(serializers.Serializer):
    messages = ChatMessage(many=True)
    step = serializers.IntegerField(min_value=1, max_value=len(guide.STEPS), required=False, allow_null=True)
    project = serializers.UUIDField(required=False, allow_null=True)

    def validate_messages(self, value):
        if not value or value[-1]["role"] != "user":
            raise serializers.ValidationError("The last message must be the team's.")
        return value[-20:]  # keep the conversation short


class ChatView(APIView):
    """Talk to Milson. Answers with Gemini when configured, else from the step guide."""

    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "milson_chat"

    def throttled(self, request, wait):
        raise Throttled(wait=wait, detail=(
            "That's a lot of questions for one day. Come back tomorrow, or book a free call "
            "and a Miller coach will help your team directly."))

    def post(self, request):
        data = ChatSerializer(data=request.data)
        data.is_valid(raise_exception=True)
        v = data.validated_data
        project = Project.objects.filter(pk=v.get("project")).first() if v.get("project") else None
        text, step, source = chat.reply(v["messages"], project, v.get("step"))
        return Response({"reply": text, "step": step, "source": source})
