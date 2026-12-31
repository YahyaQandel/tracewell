from unittest import mock

from rest_framework.test import APITestCase

from accounts.tests.helpers import csrf_client, csrf_post, make_user
from orgs.models import Membership, Organization

URL = "/api/orgs/"
ANON_DETAIL = "Authentication credentials were not provided."


class CreateOrgTests(APITestCase):
    def setUp(self):
        self.user = make_user("alice")
        self.client = csrf_client()
        self.client.force_login(self.user)

    def post(self, body):
        return csrf_post(self.client, URL, body)

    def assertNothingCreated(self):
        self.assertEqual(Organization.objects.count(), 0)
        self.assertEqual(Membership.objects.count(), 0)

    def test_c1_returns_201_with_owner_role(self):
        res = self.post({"name": "Acme"})
        self.assertEqual(res.status_code, 201)
        body = res.json()
        org = Organization.objects.get()
        self.assertEqual(
            set(body), {"id", "name", "role", "created_at"}
        )
        self.assertEqual(body["id"], org.id)
        self.assertEqual(body["name"], "Acme")
        self.assertEqual(body["role"], "owner")
        self.assertTrue(body["created_at"])

    def test_c2_one_org_one_owner_membership(self):
        self.post({"name": "Acme"})
        self.assertEqual(Organization.objects.count(), 1)
        m = Membership.objects.get()
        self.assertEqual((m.user_id, m.role), (self.user.id, "owner"))
        self.assertEqual(m.organization.name, "Acme")

    def test_c3_blank(self):
        res = self.post({"name": ""})
        self.assertEqual(res.status_code, 400)
        self.assertEqual(res.json(), {"name": ["This field may not be blank."]})
        self.assertNothingCreated()

    def test_c4_whitespace_only(self):
        res = self.post({"name": "   \t "})
        self.assertEqual(res.status_code, 400)
        self.assertEqual(res.json(), {"name": ["This field may not be blank."]})
        self.assertNothingCreated()

    def test_invisible_only_names_rejected(self):
        for name in [
            "\u200b",
            "\ufeff",
            "\u200d",
            "\u2060",
            " \u200b \ufeff\t",
            "\u200b\u200d\u2060\ufeff",
            "\u3164",
            "\u2800",
            "\ufe0f",
            "\u115f",
            "\u1160",
            "\uffa0",
            "\u0301",  # Mn combining acute
            "\u20dd",  # Me combining enclosing circle
            "\ue000",  # Co private use
            "\U0010fffd",  # Co supplementary private use
            " \u3164\u2800\u0301\ue000 ",
        ]:
            with self.subTest(name=name):
                res = self.post({"name": name})
                self.assertEqual(res.status_code, 400)
                self.assertEqual(res.json(), {"name": ["This field may not be blank."]})
                self.assertNothingCreated()

    def test_invisible_chars_at_the_ends_are_stripped(self):
        for raw in ["\u200bAcme\u200b", "Acme\u200b", "\u2800Acme", "Acme\u3164", " \u200b Acme \ufeff "]:
            with self.subTest(raw=raw):
                Organization.objects.all().delete()
                res = self.post({"name": raw})
                self.assertEqual(res.status_code, 201)
                self.assertEqual(res.json()["name"], "Acme")
                self.assertEqual(Organization.objects.get().name, "Acme")

    def test_tag_sequence_flags_and_prepended_marks_at_the_end_stay_verbatim(self):
        def tags(word):
            return "".join(chr(0xE0000 + ord(c)) for c in word) + "\U000e007f"

        for name in [
            "Team \U0001f3f4" + tags("gbsct"),  # Scotland
            "Team \U0001f3f4" + tags("gbeng"),  # England
            "Team \U0001f3f4" + tags("gbwls"),  # Wales
            "a\u0600",
            "a\u0605",
            "a\u06dd",
            "a\u08e2",
            "a\U000110bd",
            "a\U000110cd",
            "\u0600" + "1",
        ]:
            with self.subTest(name=name):
                Organization.objects.all().delete()
                res = self.post({"name": name})
                self.assertEqual(res.status_code, 201)
                self.assertEqual(res.json()["name"], name)
                self.assertEqual(Organization.objects.get().name, name)

    def test_only_tag_chars_or_prepended_marks_is_still_blank(self):
        for name in ["\U000e0067\U000e007f", "\u0600", "\u0600\u06dd", " \U000e007f "]:
            with self.subTest(name=name):
                res = self.post({"name": name})
                self.assertEqual(res.status_code, 400)
                self.assertEqual(res.json(), {"name": ["This field may not be blank."]})
                self.assertNothingCreated()

    def test_interior_invisible_chars_stay_verbatim(self):
        Organization.objects.all().delete()
        res = self.post({"name": "Ac\u200bme"})
        self.assertEqual(res.status_code, 201)
        self.assertEqual(Organization.objects.get().name, "Ac\u200bme")

    def test_trailing_combining_mark_and_unassigned_stay_valid_verbatim(self):
        # Combining mark after a real letter is legitimate ("e" + U+0301).
        for name in ["e\u0301", "\u0378"]:
            with self.subTest(name=name):
                Organization.objects.all().delete()
                res = self.post({"name": name})
                self.assertEqual(res.status_code, 201)
                self.assertEqual(Organization.objects.get().name, name)

    def test_length_counted_after_stripping_invisible(self):
        res = self.post({"name": "\u200b" + "a" * 100 + "\u200b"})
        self.assertEqual(res.status_code, 201)

    def test_lone_surrogate_name_rejected_by_drf_validator(self):
        self.client.get("/api/auth/csrf/")
        for raw, code in [
            (b'{"name":"\\ud800"}', "D800"),
            (b'{"name":"Acme\\udfff"}', "DFFF"),
        ]:
            with self.subTest(raw=raw):
                res = self.client.generic(
                    "POST",
                    URL,
                    raw,
                    content_type="application/json",
                    HTTP_X_CSRFTOKEN=self.client.cookies["csrftoken"].value,
                )
                self.assertEqual(res.status_code, 400)
                self.assertEqual(
                    res.json(),
                    {"name": [f"Surrogate characters are not allowed: U+{code}."]},
                )
                self.assertNothingCreated()

    def test_c5_missing_and_null(self):
        res = self.post({})
        self.assertEqual(res.status_code, 400)
        self.assertEqual(res.json(), {"name": ["This field is required."]})
        res = self.post({"name": None})
        self.assertEqual(res.status_code, 400)
        self.assertEqual(res.json(), {"name": ["This field may not be null."]})
        self.assertNothingCreated()

    def test_c6_too_long_and_exact_100(self):
        res = self.post({"name": "a" * 101})
        self.assertEqual(res.status_code, 400)
        self.assertEqual(
            res.json(),
            {"name": ["Ensure this field has no more than 100 characters."]},
        )
        self.assertNothingCreated()
        res = self.post({"name": "a" * 100})
        self.assertEqual(res.status_code, 201)
        self.assertEqual(Organization.objects.get().name, "a" * 100)

    def test_c7_trimmed(self):
        res = self.post({"name": "  Acme  "})
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.json()["name"], "Acme")
        self.assertEqual(Organization.objects.get().name, "Acme")

    def test_c8_non_string(self):
        for value in (123, True, ["a"], {"a": 1}, 1.5):
            with self.subTest(value=value):
                res = self.post({"name": value})
                self.assertEqual(res.status_code, 400)
                self.assertEqual(res.json(), {"name": ["Not a valid string."]})
        self.assertNothingCreated()

    def test_c9_unauthenticated(self):
        res = csrf_post(csrf_client(), URL, {"name": "Acme"})
        self.assertEqual(res.status_code, 403)
        self.assertEqual(res.json(), {"detail": ANON_DETAIL})
        self.assertNothingCreated()

    def test_c10_missing_csrf_header(self):
        self.client.get("/api/auth/csrf/")  # cookie present, header absent
        self.assertIn("csrftoken", self.client.cookies)
        res = self.client.post(URL, {"name": "Acme"}, format="json")
        self.assertEqual(res.status_code, 403)
        self.assertEqual(res.json(), {"detail": "CSRF Failed: CSRF token missing."})
        self.assertNothingCreated()

    def test_c10_wrong_csrf_token(self):
        self.client.get("/api/auth/csrf/")  # cookie present, header wrong
        self.assertIn("csrftoken", self.client.cookies)
        res = csrf_post(self.client, URL, {"name": "Acme"}, token="wrong")
        self.assertEqual(res.status_code, 403)
        self.assertEqual(
            res.json(),
            {"detail": "CSRF Failed: CSRF token from the 'X-Csrftoken' HTTP header has incorrect length."},
        )
        self.assertNothingCreated()

    def test_c11_duplicate_names_allowed(self):
        first = self.post({"name": "Acme"})
        second = self.post({"name": "Acme"})
        self.assertEqual((first.status_code, second.status_code), (201, 201))
        self.assertNotEqual(first.json()["id"], second.json()["id"])
        self.assertEqual(Organization.objects.count(), 2)

    def test_c12_atomic_no_orphan_org(self):
        from orgs import services

        with mock.patch.object(
            services.Membership.objects, "create", side_effect=RuntimeError("boom")
        ):
            with self.assertRaises(RuntimeError):
                services.create_organization(user=self.user, name="Acme")
        self.assertEqual(Organization.objects.count(), 0)

    def test_service_creates_org_and_owner(self):
        from orgs import services

        m = services.create_organization(user=self.user, name="Acme")
        self.assertEqual(m.role, "owner")
        self.assertEqual(m.organization.name, "Acme")

    def test_unicode_and_html_verbatim(self):
        for name in ("Café 日本語 \U0001f680", "<b>x</b> & \"q\""):
            with self.subTest(name=name):
                res = self.post({"name": name})
                self.assertEqual(res.status_code, 201)
                self.assertEqual(res.json()["name"], name)
                self.assertTrue(Organization.objects.filter(name=name).exists())

    def test_malformed_json_is_400(self):
        self.client.get("/api/auth/csrf/")
        token = self.client.cookies["csrftoken"].value
        res = self.client.post(
            URL, data="{bad", content_type="application/json", HTTP_X_CSRFTOKEN=token
        )
        self.assertEqual(res.status_code, 400)

    def test_unsupported_methods_405(self):
        self.client.get("/api/auth/csrf/")
        token = self.client.cookies["csrftoken"].value
        for method in ("put", "patch", "delete"):
            with self.subTest(method=method):
                res = getattr(self.client, method)(
                    URL, {"name": "x"}, format="json", HTTP_X_CSRFTOKEN=token
                )
                self.assertEqual(res.status_code, 405)
