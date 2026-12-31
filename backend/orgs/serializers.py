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


# Cf characters that are part of visible graphemes, so never end-stripped:
# emoji tag sequence characters (subdivision flags such as Scotland) and
# prepended concatenation marks (Arabic number signs etc.). A name made only of
# these is still blank: blank detection uses is_invisible, not is_strippable.
KEEP_AT_ENDS = frozenset(
    {chr(c) for c in range(0xE0020, 0xE0080)}
    | {chr(c) for c in (*range(0x0600, 0x0606), 0x06DD, 0x08E2, 0x110BD, 0x110CD)}
)


def is_strippable(char):
    # Combining marks stay: a trailing mark can belong to the last real letter.
    return (
        is_invisible(char)
        and unicodedata.category(char) not in {"Mn", "Me"}
        and char not in KEEP_AT_ENDS
    )


class StrictTrimmedCharField(serializers.CharField):
    """CharField that rejects non-strings instead of coercing them. Names made
    only of whitespace, control/format, combining-mark, private-use and known
    blank-glyph characters are blank. Invisible characters at either end are
    stripped (combining marks excepted, they may belong to the last letter);
    interior ones are kept."""

    def to_internal_value(self, data):
        if not isinstance(data, str):
            self.fail("invalid")
        value = super().to_internal_value(data)
        if all(is_invisible(c) for c in value):
            self.fail("blank")
        end = len(value)
        while end and is_strippable(value[end - 1]):
            end -= 1
        start = 0
        while start < end and is_strippable(value[start]):
            start += 1
        return value[start:end]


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
