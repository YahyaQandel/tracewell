import unicodedata

from rest_framework import serializers

from .models import Membership, Organization


INVISIBLE_CHARS = frozenset("\u3164\u2800\ufe0f\u115f\u1160\uffa0")
# Cf format, Cc control, Mn/Me combining marks, Co private use. Cn (unassigned)
# is excluded: it depends on the Python/Unicode version.
INVISIBLE_CATEGORIES = frozenset({"Cf", "Cc", "Mn", "Me", "Co"})


def is_invisible(char):
    return (
        char.isspace()
        or char in INVISIBLE_CHARS
        or unicodedata.category(char) in INVISIBLE_CATEGORIES
    )


class StrictTrimmedCharField(serializers.CharField):
    """CharField that rejects non-strings instead of coercing them, and treats
    names made only of whitespace, control/format, combining-mark, private-use
    and known blank-glyph characters as blank."""

    def to_internal_value(self, data):
        if not isinstance(data, str):
            self.fail("invalid")
        try:
            data.encode("utf-8")
        except UnicodeEncodeError:  # lone surrogate: SQLite would raise a 500
            self.fail("invalid")
        value = super().to_internal_value(data)
        if all(is_invisible(c) for c in value):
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
