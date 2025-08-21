# backend/rooms/views.py

from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import Room, RoomMember
from .serializers import RoomSerializer

class RoomViewSet(viewsets.ModelViewSet):
    queryset = Room.objects.all()
    serializer_class = RoomSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # Users should only see rooms they are members of
        return Room.objects.filter(members__user=self.request.user)

    def perform_create(self, serializer):
        # Set the creator to the current user
        room = serializer.save(creator=self.request.user)
        # Add the creator as the first member with the 'CREATOR' role
        RoomMember.objects.create(room=room, user=self.request.user, role=RoomMember.Role.CREATOR)