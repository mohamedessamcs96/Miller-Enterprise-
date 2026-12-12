from rest_framework import viewsets

from .models import ClientStory, Offer, Service, Workshop
from .serializers import (
    ClientStorySerializer,
    OfferSerializer,
    ServiceSerializer,
    WorkshopSerializer,
)


def published(model):
    return model.objects.filter(is_published=True)


class ServiceViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = published(Service)
    serializer_class = ServiceSerializer
    lookup_field = "slug"


class WorkshopViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = published(Workshop).prefetch_related("agenda", "modules")
    serializer_class = WorkshopSerializer
    lookup_field = "slug"


class OfferViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = published(Offer)
    serializer_class = OfferSerializer


class ClientStoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = published(ClientStory)
    serializer_class = ClientStorySerializer
