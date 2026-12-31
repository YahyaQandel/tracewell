from django.test import override_settings
from rest_framework.test import APITestCase

from accounts.tests.helpers import csrf_client, csrf_post, make_user

PATHS = ["/api/orgs", "/api/auth/login"]


class SlashlessPathTests(APITestCase):
    """APPEND_SLASH is off: slashless API paths 404, never 301 (a browser would
    replay a 301 as GET) and never 500 (DEBUG raises RuntimeError on POST)."""

    def setUp(self):
        self.client = csrf_client()
        self.client.force_login(make_user("alice"))

    def test_post_and_get_404_in_both_debug_modes(self):
        for debug in (False, True):
            for path in PATHS:
                with self.subTest(debug=debug, path=path, method="POST"), override_settings(
                    DEBUG=debug
                ):
                    res = csrf_post(self.client, path, {"name": "Acme"})
                    self.assertEqual(res.status_code, 404)
                with self.subTest(debug=debug, path=path, method="GET"), override_settings(
                    DEBUG=debug
                ):
                    self.assertEqual(self.client.get(path).status_code, 404)
