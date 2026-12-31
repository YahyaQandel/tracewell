import os
from unittest import mock

from django.core.exceptions import ImproperlyConfigured
from django.test import SimpleTestCase

from config.settings import csrf_trusted_origins, env_list, get_secret_key, proxy_ssl_header


class EnvListTests(SimpleTestCase):
    def test_default_when_unset(self):
        with mock.patch.dict(os.environ, clear=False):
            os.environ.pop("X_HOSTS", None)
            self.assertEqual(env_list("X_HOSTS", "localhost,127.0.0.1"), ["localhost", "127.0.0.1"])

    def test_strips_whitespace_and_drops_empties(self):
        with mock.patch.dict(os.environ, {"X_HOSTS": " a.com, ,b.com ,,"}):
            self.assertEqual(env_list("X_HOSTS", "x"), ["a.com", "b.com"])


class CsrfTrustedOriginsTests(SimpleTestCase):
    def test_default_is_the_two_vite_origins(self):
        with mock.patch.dict(os.environ, clear=False):
            os.environ.pop("DJANGO_CSRF_TRUSTED_ORIGINS", None)
            self.assertEqual(
                csrf_trusted_origins(),
                ["http://localhost:5173", "http://127.0.0.1:5173"],
            )

    def test_env_overrides_comma_separated(self):
        with mock.patch.dict(
            os.environ, {"DJANGO_CSRF_TRUSTED_ORIGINS": " https://a.example, ,https://b.example "}
        ):
            self.assertEqual(
                csrf_trusted_origins(), ["https://a.example", "https://b.example"]
            )


class ProxySslHeaderTests(SimpleTestCase):
    def test_off_by_default(self):
        with mock.patch.dict(os.environ, clear=False):
            os.environ.pop("DJANGO_TRUST_PROXY_SSL_HEADER", None)
            self.assertIsNone(proxy_ssl_header())

    def test_on_when_truthy(self):
        with mock.patch.dict(os.environ, {"DJANGO_TRUST_PROXY_SSL_HEADER": "true"}):
            self.assertEqual(proxy_ssl_header(), ("HTTP_X_FORWARDED_PROTO", "https"))

    def test_off_when_falsy(self):
        with mock.patch.dict(os.environ, {"DJANGO_TRUST_PROXY_SSL_HEADER": "false"}):
            self.assertIsNone(proxy_ssl_header())

    def test_django_setting_matches_environment_at_import(self):
        from django.conf import settings

        self.assertEqual(settings.SECURE_PROXY_SSL_HEADER, proxy_ssl_header())


class SecretKeyTests(SimpleTestCase):
    def test_missing_key_in_production_raises(self):
        with mock.patch.dict(os.environ, clear=False):
            os.environ.pop("DJANGO_SECRET_KEY", None)
            with self.assertRaises(ImproperlyConfigured):
                get_secret_key(debug=False)

    def test_empty_key_in_production_raises(self):
        with mock.patch.dict(os.environ, {"DJANGO_SECRET_KEY": ""}):
            with self.assertRaises(ImproperlyConfigured):
                get_secret_key(debug=False)

    def test_missing_key_in_debug_uses_dev_fallback(self):
        with mock.patch.dict(os.environ, clear=False):
            os.environ.pop("DJANGO_SECRET_KEY", None)
            self.assertEqual(get_secret_key(debug=True), "dev-insecure-key-change-me")

    def test_set_key_is_used_in_production(self):
        with mock.patch.dict(os.environ, {"DJANGO_SECRET_KEY": "real-secret"}):
            self.assertEqual(get_secret_key(debug=False), "real-secret")
