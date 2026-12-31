from rest_framework.test import APIClient

PASSWORD = "s3cret-pass-123"


def make_user(username="alice", password=PASSWORD, email=None, **extra):
    from django.contrib.auth import get_user_model

    return get_user_model().objects.create_user(
        username=username,
        password=password,
        email=email if email is not None else f"{username}@example.com",
        **extra,
    )


def csrf_client():
    return APIClient(enforce_csrf_checks=True)


def csrf_post(client, url, data=None, token=None, **extra):
    """Fetch a CSRF token (unless given) and POST JSON with X-CSRFToken."""
    if token is None:
        client.get("/api/auth/csrf/")
        token = client.cookies["csrftoken"].value
    return client.post(
        url, data if data is not None else {}, format="json", HTTP_X_CSRFTOKEN=token, **extra
    )
