from django.contrib.sessions.models import Session
from rest_framework.test import APIClient, APITestCase

from .helpers import PASSWORD, csrf_client, csrf_post, make_user

ANON_DETAIL = "Authentication credentials were not provided."
BAD_CREDS = "Invalid username or password."
MISSING = "Username and password are required."


def login(client, username="alice", password=PASSWORD):
    return csrf_post(
        client, "/api/auth/login/", {"username": username, "password": password}
    )


class CsrfEndpointTests(APITestCase):
    def test_a1_csrf_sets_cookie_and_returns_empty_object(self):
        client = csrf_client()
        res = client.get("/api/auth/csrf/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json(), {})
        self.assertIn("csrftoken", res.cookies)
        self.assertTrue(res.cookies["csrftoken"].value)


class LoginTests(APITestCase):
    def setUp(self):
        self.user = make_user("alice", email="alice@example.com")

    def test_a2_valid_login(self):
        client = csrf_client()
        res = login(client)
        self.assertEqual(res.status_code, 200)
        self.assertEqual(
            res.json(),
            {"id": self.user.id, "username": "alice", "email": "alice@example.com"},
        )
        self.assertIn("sessionid", res.cookies)

    def test_a3_bad_password(self):
        client = csrf_client()
        res = login(client, password="wrong")
        self.assertEqual(res.status_code, 400)
        self.assertEqual(res.json(), {"detail": BAD_CREDS})
        self.assertNotIn("sessionid", res.cookies)

    def test_a3_failed_login_ends_existing_session(self):
        make_user("bob")
        client = csrf_client()
        self.assertEqual(login(client).status_code, 200)
        self.assertEqual(client.get("/api/auth/me/").status_code, 200)
        res = login(client, username="bob", password="wrong")
        self.assertEqual(res.status_code, 400)
        self.assertEqual(res.json(), {"detail": BAD_CREDS})
        self.assertEqual(client.get("/api/auth/me/").status_code, 403)

    def test_a3_unknown_user(self):
        res = login(csrf_client(), username="nobody")
        self.assertEqual(res.status_code, 400)
        self.assertEqual(res.json(), {"detail": BAD_CREDS})
        self.assertNotIn("sessionid", res.cookies)

    def test_a3_inactive_user(self):
        make_user("ghost", is_active=False)
        res = login(csrf_client(), username="ghost")
        self.assertEqual(res.status_code, 400)
        self.assertEqual(res.json(), {"detail": BAD_CREDS})
        self.assertNotIn("sessionid", res.cookies)

    def test_a4_missing_fields(self):
        for body in (
            {},
            {"username": "alice"},
            {"password": PASSWORD},
            {"username": "", "password": ""},
            {"username": "alice", "password": ""},
        ):
            with self.subTest(body=body):
                res = csrf_post(csrf_client(), "/api/auth/login/", body)
                self.assertEqual(res.status_code, 400)
                self.assertEqual(res.json(), {"detail": MISSING})

    def test_a4_missing_field_while_logged_in_keeps_session(self):
        client = csrf_client()
        self.assertEqual(login(client).status_code, 200)
        res = csrf_post(client, "/api/auth/login/", {"username": "alice"})
        self.assertEqual(res.status_code, 400)
        self.assertEqual(res.json(), {"detail": MISSING})
        self.assertEqual(client.get("/api/auth/me/").status_code, 200)

    def test_a4_non_string_fields(self):
        for body in (
            {"username": 1, "password": PASSWORD},
            {"username": "alice", "password": ["x"]},
            {"username": None, "password": None},
        ):
            with self.subTest(body=body):
                res = csrf_post(csrf_client(), "/api/auth/login/", body)
                self.assertEqual(res.status_code, 400)
                self.assertEqual(res.json(), {"detail": MISSING})

    def test_a4_non_dict_body(self):
        res = csrf_post(csrf_client(), "/api/auth/login/", ["a", "b"])
        self.assertEqual(res.status_code, 400)
        self.assertEqual(res.json(), {"detail": MISSING})

    def test_malformed_json_is_400(self):
        client = csrf_client()
        client.get("/api/auth/csrf/")
        token = client.cookies["csrftoken"].value
        res = client.post(
            "/api/auth/login/",
            data="{not json",
            content_type="application/json",
            HTTP_X_CSRFTOKEN=token,
        )
        self.assertEqual(res.status_code, 400)

    def test_a8_login_without_csrf_is_403(self):
        client = csrf_client()
        res = client.post(
            "/api/auth/login/",
            {"username": "alice", "password": PASSWORD},
            format="json",
        )
        self.assertEqual(res.status_code, 403)
        self.assertTrue(res.json()["detail"].startswith("CSRF Failed"))

    def test_a8_login_wrong_csrf_is_403(self):
        client = csrf_client()
        client.get("/api/auth/csrf/")
        res = client.post(
            "/api/auth/login/",
            {"username": "alice", "password": PASSWORD},
            format="json",
            HTTP_X_CSRFTOKEN="wrong",
        )
        self.assertEqual(res.status_code, 403)
        self.assertTrue(res.json()["detail"].startswith("CSRF Failed"))


class MeAndLogoutTests(APITestCase):
    def setUp(self):
        self.user = make_user("alice")

    def test_a7_me_unauthenticated(self):
        res = APIClient().get("/api/auth/me/")
        self.assertEqual(res.status_code, 403)
        self.assertEqual(res.json(), {"detail": ANON_DETAIL})
        self.assertNotIn("WWW-Authenticate", res.headers)

    def test_a6_me_matches_login(self):
        client = csrf_client()
        login_body = login(client).json()
        res = client.get("/api/auth/me/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json(), login_body)

    def test_a5_logout_ends_session(self):
        client = csrf_client()
        login(client)
        self.assertEqual(Session.objects.count(), 1)
        res = csrf_post(client, "/api/auth/logout/")
        self.assertEqual(res.status_code, 204)
        self.assertEqual(Session.objects.count(), 0)
        me = client.get("/api/auth/me/")
        self.assertEqual(me.status_code, 403)
        self.assertEqual(me.json(), {"detail": ANON_DETAIL})

    def test_logout_anonymous_is_403(self):
        res = csrf_post(csrf_client(), "/api/auth/logout/")
        self.assertEqual(res.status_code, 403)
        self.assertEqual(res.json(), {"detail": ANON_DETAIL})

    def test_a8_logout_without_csrf_is_403(self):
        client = csrf_client()
        login(client)
        res = client.post("/api/auth/logout/", {}, format="json")
        self.assertEqual(res.status_code, 403)
        self.assertTrue(res.json()["detail"].startswith("CSRF Failed"))


class RoutingTests(APITestCase):
    def test_a9_non_api_path_404(self):
        self.assertEqual(APIClient().get("/").status_code, 404)
        self.assertEqual(APIClient().get("/admin/").status_code, 404)

    def test_a9_no_cors_headers_for_foreign_origin(self):
        res = APIClient().get("/api/auth/csrf/", HTTP_ORIGIN="http://evil.example")
        self.assertEqual(res.status_code, 200)
        self.assertFalse(res.has_header("Access-Control-Allow-Origin"))


class LoginSurrogateTests(APITestCase):
    def post_raw(self, body):
        client = csrf_client()
        client.get("/api/auth/csrf/")
        return client.generic(
            "POST",
            "/api/auth/login/",
            body,
            content_type="application/json",
            HTTP_X_CSRFTOKEN=client.cookies["csrftoken"].value,
        )

    def test_lone_surrogate_username_or_password_is_400_not_500(self):
        for body in [
            b'{"username":"\\ud800","password":"x"}',
            b'{"username":"alice","password":"\\udfff"}',
            b'{"username":"a\\ud800b","password":"x"}',
        ]:
            with self.subTest(body=body):
                res = self.post_raw(body)
                self.assertEqual(res.status_code, 400)
                self.assertEqual(res.json(), {"detail": MISSING})
