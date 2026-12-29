from django.db import IntegrityError, transaction
from django.test import TestCase

from accounts.tests.helpers import make_user
from orgs.models import Membership, Organization


class ModelTests(TestCase):
    def test_organization_allows_duplicate_names(self):
        a = Organization.objects.create(name="Acme")
        b = Organization.objects.create(name="Acme")
        self.assertNotEqual(a.id, b.id)
        self.assertIsNotNone(a.created_at)

    def test_membership_unique_per_user_org(self):
        user = make_user()
        org = Organization.objects.create(name="Acme")
        Membership.objects.create(user=user, organization=org, role=Membership.Role.OWNER)
        with self.assertRaises(IntegrityError), transaction.atomic():
            Membership.objects.create(
                user=user, organization=org, role=Membership.Role.MEMBER
            )

    def test_role_choices(self):
        self.assertEqual(
            [value for value, _ in Membership.Role.choices], ["owner", "member"]
        )

    def test_reverse_relations(self):
        user = make_user()
        org = Organization.objects.create(name="Acme")
        Membership.objects.create(user=user, organization=org, role="owner")
        self.assertEqual(user.memberships.count(), 1)
        self.assertEqual(org.memberships.count(), 1)
