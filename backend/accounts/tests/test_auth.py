from django.test import SimpleTestCase  # noqa: F401
from rest_framework.test import APITestCase

from .helpers import csrf_client


class CsrfEndpointTests(APITestCase):
    def test_a1_csrf_sets_cookie_and_returns_empty_object(self):
        client = csrf_client()
        res = client.get("/api/auth/csrf/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json(), {})
        self.assertIn("csrftoken", res.cookies)
        self.assertTrue(res.cookies["csrftoken"].value)
