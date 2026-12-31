import unicodedata

from rest_framework import serializers

from .models import Membership, Organization


class StrictTrimmedCharField(serializers.CharField):
    """CharField that rejects non-strings instead of coercing them, and treats
    names made only of whitespace/control/format characters as blank."""

    def to_internal_value(self, data):
        if not isinstance(data, str):
            self.fail("invalid")
        try:
            data.encode("utf-8")
        except UnicodeEncodeError:  # lone surrogate: SQLite would raise a 500
            self.fail("invalid")
        value = super().to_internal_value(data)
        if all(c.isspace() or unicodedata.category(c) in ("Cf", "Cc") for c in value):
            self.fail("blank")
        return value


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
