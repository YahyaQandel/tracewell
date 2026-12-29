from rest_framework.authentication import SessionAuthentication


class AlwaysCsrfSessionAuthentication(SessionAuthentication):
    """Enforce CSRF even when no user is logged in (needed for login)."""

    def authenticate(self, request):
        result = super().authenticate(request)
        if result is None:
            self.enforce_csrf(request)
        return result
