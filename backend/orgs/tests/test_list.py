import datetime

from django.db import connection
from django.test.utils import CaptureQueriesContext
from django.utils import timezone
from rest_framework.test import APIClient, APITestCase

from accounts.tests.helpers import make_user
from orgs.models import Membership, Organization

URL = "/api/orgs/"
ANON_DETAIL = "Authentication credentials were not provided."


def join(user, name, role="owner", at=None):
    org = Organization.objects.create(name=name)
    m = Membership.objects.create(user=user, organization=org, role=role)
    if at is not None:
        Membership.objects.filter(pk=m.pk).update(created_at=at)
    return org, m


class ListOrgTests(APITestCase):
    def setUp(self):
        self.user = make_user("alice")
        self.client = APIClient()
        self.client.force_login(self.user)

    def test_l1_empty(self):
        res = self.client.get(URL)
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json(), [])

    def test_l2_all_orgs_with_role_ordered_by_membership_created(self):
        now = timezone.now()
        late, _ = join(self.user, "Late", at=now)
        early, _ = join(self.user, "Early", role="member", at=now - datetime.timedelta(days=2))
        res = self.client.get(URL)
        self.assertEqual(res.status_code, 200)
        body = res.json()
        self.assertEqual([o["id"] for o in body], [early.id, late.id])
        self.assertEqual(
            [(o["name"], o["role"]) for o in body],
            [("Early", "member"), ("Late", "owner")],
        )
        self.assertEqual(set(body[0]), {"id", "name", "role", "created_at"})
        self.assertTrue(body[0]["created_at"])

    def test_l3_no_cross_user_leakage(self):
        other = make_user("bob")
        join(other, "BobCo")
        join(self.user, "Mine")
        names = [o["name"] for o in self.client.get(URL).json()]
        self.assertEqual(names, ["Mine"])

    def test_l4_member_role_shown(self):
        join(self.user, "Theirs", role="member")
        self.assertEqual(self.client.get(URL).json()[0]["role"], "member")

    def test_l5_unauthenticated(self):
        res = APIClient().get(URL)
        self.assertEqual(res.status_code, 403)
        self.assertEqual(res.json(), {"detail": ANON_DETAIL})

    def test_l6_constant_query_count(self):
        join(self.user, "One")
        with CaptureQueriesContext(connection) as one:
            self.client.get(URL)
        for i in range(4):
            join(self.user, f"More{i}")
        with CaptureQueriesContext(connection) as five:
            res = self.client.get(URL)
        self.assertEqual(len(res.json()), 5)
        self.assertEqual(len(one), len(five))

    def test_l7_tie_break_by_membership_id(self):
        at = timezone.now()
        orgs = [join(self.user, f"Org{i}", at=at) for i in range(3)]
        expected = [o.id for o, m in sorted(orgs, key=lambda pair: pair[1].id)]
        ids = [o["id"] for o in self.client.get(URL).json()]
        self.assertEqual(ids, expected)
