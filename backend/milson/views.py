from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework import generics, serializers
from rest_framework.exceptions import PermissionDenied, Throttled
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.throttling import ScopedRateThrottle

from . import chat, guide, ideas
from .models import Project
from .serializers import ProjectSerializer


def _owner(request):
    return request.user if request.user.is_authenticated else None


class ProjectCreateView(generics.CreateAPIView):
    """Start a project. The id in the response is the team's private link."""

    serializer_class = ProjectSerializer
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "milson"

    def perform_create(self, serializer):
        serializer.save(owner=_owner(self.request))


class IdeaSerializer(serializers.Serializer):
    idea = serializers.CharField(min_length=8, max_length=600)


class QuickProjectView(APIView):
    """One sentence in, a full 7-step plan out. Saved to the account when signed in."""

    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "milson"

    def post(self, request):
        data = IdeaSerializer(data=request.data)
        data.is_valid(raise_exception=True)
        fields, source = ideas.draft(data.validated_data["idea"].strip())
        project = ProjectSerializer(data=dict(fields, stack="django", host="pythonanywhere", budget="free"),
                                    context={"request": request})
        if not project.is_valid():  # an odd AI draft: fall back to the template
            fields, source = ideas._template(data.validated_data["idea"].strip()), "template"
            project = ProjectSerializer(data=dict(fields, stack="django", host="pythonanywhere", budget="free"),
                                        context={"request": request})
            project.is_valid(raise_exception=True)
        project.save(owner=_owner(request))
        return Response(dict(project.data, source=source), status=201)


class ProjectDetailView(generics.RetrieveUpdateAPIView):
    """Anyone with the link can open it. Only the owner can change a saved project."""

    queryset = Project.objects.all()
    serializer_class = ProjectSerializer
    http_method_names = ["get", "patch", "head", "options"]

    def perform_update(self, serializer):
        project = serializer.instance
        if project.owner_id and project.owner_id != self.request.user.id:
            raise PermissionDenied("Only the person who saved this plan can change it.")
        serializer.save()


class ClaimProjectView(APIView):
    """Save a plan made before signing up to the signed-in account."""

    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        project = get_object_or_404(Project, pk=pk)
        if project.owner_id and project.owner_id != request.user.id:
            raise PermissionDenied("This plan is already saved to another account.")
        if not project.owner_id:
            project.owner = request.user
            project.save(update_fields=["owner", "updated_at"])
        return Response(ProjectSerializer(project, context={"request": request}).data)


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

    permission_classes = [IsAuthenticated]  # visitors get the intro and one idea, not the chat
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
