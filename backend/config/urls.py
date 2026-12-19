from django.contrib import admin
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from accounts import manage, views as accounts
from askmiller.views import AskView, SendIdeasView
from content import views as content
from leads.views import BookingRequestCreateView, SlotsView
from milson import views as milson

admin.site.site_header = "Miller Enterprise"
admin.site.site_title = "Miller admin"
admin.site.index_title = "Website content and leads"

router = DefaultRouter()
router.register("services", content.ServiceViewSet)
router.register("workshops", content.WorkshopViewSet)
router.register("offers", content.OfferViewSet)
router.register("stories", content.ClientStoryViewSet)

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include(router.urls)),
    path("api/slots/", SlotsView.as_view(), name="slots"),
    path("api/bookings/", BookingRequestCreateView.as_view(), name="booking-create"),
    path("api/ask-miller/", AskView.as_view(), name="ask-miller"),
    path("api/ask-miller/<uuid:pk>/email/", SendIdeasView.as_view(), name="ask-miller-email"),
    path("api/milson/chat/", milson.ChatView.as_view(), name="milson-chat"),
    path("api/auth/login/", accounts.LoginView.as_view(), name="login"),
    path("api/auth/logout/", accounts.LogoutView.as_view(), name="logout"),
    path("api/auth/me/", accounts.MeView.as_view(), name="me"),
    path("api/manage/overview/", manage.Overview.as_view()),
    path("api/manage/bookings/", manage.Bookings.as_view()),
    path("api/manage/bookings/<int:pk>/", manage.BookingChange.as_view()),
    path("api/manage/projects/", manage.Projects.as_view()),
    path("api/manage/ideas/", manage.Ideas.as_view()),
    path("api/manage/accounts/", manage.Accounts.as_view()),
    path("api/manage/accounts/<int:pk>/", manage.AccountChange.as_view()),
    path("api/milson/quick/", milson.QuickProjectView.as_view(), name="milson-quick"),
    path("api/milson/projects/", milson.ProjectCreateView.as_view(), name="milson-create"),
    path("api/milson/projects/<uuid:pk>/claim/", milson.ClaimProjectView.as_view(), name="milson-claim"),
    path("api/milson/projects/<uuid:pk>/", milson.ProjectDetailView.as_view(), name="milson-project"),
    path("api/milson/projects/<uuid:pk>/manifest/", milson.manifest_view, name="milson-manifest"),
]
