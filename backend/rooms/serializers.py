# backend/rooms/serializers.py

from rest_framework import serializers
from .models import Room, RoomMember, Message
from users.serializers import UserSerializer

class MessageSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = Message
        fields = ['id', 'user', 'content', 'timestamp']

class RoomMemberSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = RoomMember
        fields = ['id', 'user', 'role', 'joined_at']

class RoomSerializer(serializers.ModelSerializer):
    creator = UserSerializer(read_only=True)
    members = RoomMemberSerializer(many=True, read_only=True)
    messages = MessageSerializer(many=True, read_only=True)

    class Meta:
        model = Room
        fields = ['id', 'name', 'room_type', 'creator', 'members', 'messages', 'created_at']