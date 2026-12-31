from django.db import transaction

from .models import Membership, Organization


def create_organization(*, user, name):
    """Create an organization and make `user` its owner, atomically."""
    with transaction.atomic():
        organization = Organization.objects.create(name=name)
        return Membership.objects.create(
            user=user, organization=organization, role=Membership.Role.OWNER
        )
