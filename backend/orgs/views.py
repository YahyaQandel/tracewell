from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from . import services
from .models import Membership
from .serializers import (
    OrganizationCreateSerializer,
    OrganizationMembershipSerializer,
)


class OrganizationListCreateView(APIView):
    def get(self, request):
        memberships = (
            Membership.objects.filter(user=request.user)
            .select_related("organization")
            .order_by("created_at", "id")
        )
        return Response(OrganizationMembershipSerializer(memberships, many=True).data)

    def post(self, request):
        serializer = OrganizationCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        membership = services.create_organization(
            user=request.user, name=serializer.validated_data["name"]
        )
        return Response(
            OrganizationMembershipSerializer(membership).data,
            status=status.HTTP_201_CREATED,
        )
