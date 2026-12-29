from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from . import services
from .serializers import (
    OrganizationCreateSerializer,
    OrganizationMembershipSerializer,
)


class OrganizationListCreateView(APIView):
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
