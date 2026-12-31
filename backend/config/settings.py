import os
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent


def env_bool(name, default):
    return os.environ.get(name, str(default)).lower() in ("1", "true", "yes", "on")


def env_list(name, default):
    raw = os.environ.get(name, default)
    return [item.strip() for item in raw.split(",") if item.strip()]


def csrf_trusted_origins():
    # Default: Vite dev server proxy forwards the browser Origin.
    return env_list(
        "DJANGO_CSRF_TRUSTED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    )


def allowed_hosts():
    return env_list("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1")


def secure_cookies():
    return env_bool("DJANGO_SECURE_COOKIES", False)


def proxy_ssl_header():
    """Opt-in: trust X-Forwarded-Proto only when behind a proxy that sets it."""
    if env_bool("DJANGO_TRUST_PROXY_SSL_HEADER", False):
        return ("HTTP_X_FORWARDED_PROTO", "https")
    return None


def get_secret_key(debug):
    key = os.environ.get("DJANGO_SECRET_KEY")
    if key:
        return key
    if debug:
        return "dev-insecure-key-change-me"
    raise ImproperlyConfigured("DJANGO_SECRET_KEY must be set when DJANGO_DEBUG is false.")


# Dev-only fallbacks: set DJANGO_DEBUG=false and DJANGO_SECRET_KEY in production.
DEBUG = env_bool("DJANGO_DEBUG", True)
SECRET_KEY = get_secret_key(DEBUG)
ALLOWED_HOSTS = allowed_hosts()

INSTALLED_APPS = [
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "rest_framework",
    "accounts",
    "orgs",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
]

# Off on purpose: with APPEND_SLASH, POST /api/orgs (no slash) is a 301 that
# browsers replay as GET (create looks like it succeeded) and a 500
# RuntimeError under DEBUG. Slashless API paths now 404.
APPEND_SLASH = False

ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"
ASGI_APPLICATION = "config.asgi.application"

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": BASE_DIR / "db.sqlite3",
    }
}

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
USE_TZ = True
TIME_ZONE = "UTC"
LANGUAGE_CODE = "en-us"

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework.authentication.SessionAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
    "DEFAULT_PARSER_CLASSES": ["rest_framework.parsers.JSONParser"],
    "DEFAULT_PAGINATION_CLASS": None,
}

CSRF_TRUSTED_ORIGINS = csrf_trusted_origins()
SECURE_PROXY_SSL_HEADER = proxy_ssl_header()
CSRF_COOKIE_HTTPONLY = False
CSRF_COOKIE_SAMESITE = "Lax"
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = "Lax"
_secure = secure_cookies()
CSRF_COOKIE_SECURE = _secure
SESSION_COOKIE_SECURE = _secure
