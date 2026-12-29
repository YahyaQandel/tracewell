from rest_framework import serializers

from .models import Membership, Organization


class StrictTrimmedCharField(serializers.CharField):
    """CharField that rejects non-strings instead of coercing them."""

    def to_internal_value(self, data):
        if not isinstance(data, str):
            self.fail("invalid")
        return super().to_internal_value(data)


class OrganizationCreateSerializer(serializers.Serializer):
    name = StrictTrimmedCharField(max_length=Organization._meta.get_field("name").max_length)


class OrganizationMembershipSerializer(serializers.ModelSerializer):
    id = serializers.IntegerField(source="organization_id", read_only=True)
    name = serializers.CharField(source="organization.name", read_only=True)
    created_at = serializers.DateTimeField(
        source="organization.created_at", read_only=True
    )

    class Meta:
        model = Membership
        fields = ["id", "name", "role", "created_at"]
