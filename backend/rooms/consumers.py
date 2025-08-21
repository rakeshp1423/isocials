# backend/rooms/consumers.py

import json
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model
from .models import Room, Message, RoomMember
from .serializers import MessageSerializer

User = get_user_model()

class ChatConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        self.room_id = self.scope['url_route']['kwargs']['room_id']
        self.room_group_name = f'chat_{self.room_id}'
        self.user = self.scope['user']

        # Check if the user is a member of the room
        if not await self.is_room_member(self.user, self.room_id):
            await self.close()
            return

        # Join room group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        await self.accept()

    async def disconnect(self, close_code):
        # Leave room group
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

    # Receive message from WebSocket
    async def receive_json(self, content):
        message_text = content.get('message')
        if not message_text:
            return

        # Save message to database
        message = await self.create_message(message_text)
        
        # Serialize the message
        serializer = MessageSerializer(message)
        message_data = serializer.data

        # Send message to room group
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'chat_message',
                'message': message_data
            }
        )

    # Receive message from room group
    async def chat_message(self, event):
        message = event['message']
        # Send message to WebSocket
        await self.send_json(content=message)

    @database_sync_to_async
    def is_room_member(self, user, room_id):
        return RoomMember.objects.filter(user=user, room_id=room_id).exists()

    @database_sync_to_async
    def create_message(self, message):
        return Message.objects.create(
            room_id=self.room_id,
            user=self.user,
            content=message
        )