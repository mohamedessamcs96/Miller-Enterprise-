from rest_framework.authentication import TokenAuthentication
from rest_framework.exceptions import AuthenticationFailed


class OptionalTokenAuthentication(TokenAuthentication):
    """Token auth that treats a stale or wrong token as "not signed in".

    Public pages (services, slots, Milson) keep working for a visitor whose
    browser still holds an old token; pages that need an account still answer 401.
    """

    def authenticate(self, request):
        try:
            return super().authenticate(request)
        except AuthenticationFailed:
            return None
