# backend/rooms/models.py

from django.db import models
from django.conf import settings

class Room(models.Model):
    class RoomType(models.TextChoices):
        PUBLIC = 'PUBLIC', 'Public'
        PRIVATE = 'PRIVATE', 'Private'

    name = models.CharField(max_length=100)
    room_type = models.CharField(max_length=10, choices=RoomType.choices, default=RoomType.PUBLIC)
    creator = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='created_rooms')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class RoomMember(models.Model):


    class Role(models.TextChoices):
        CREATOR = 'CREATOR', 'Creator'
        CO_ADMIN = 'CO_ADMIN', 'Co-Admin'
        MEMBER = 'MEMBER', 'Member'
    
    room = models.ForeignKey(Room, on_delete=models.CASCADE, related_name='members')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='room_memberships')
    role = models.CharField(max_length=10, choices=Role.choices, default=Role.MEMBER)
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('room', 'user')

    def __str__(self):
        return f'{self.user.email} in {self.room.name} as {self.role}'
    

class Message(models.Model):
    room = models.ForeignKey(Room, on_delete=models.CASCADE, related_name='messages')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='messages')
    content = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['timestamp']

    def __str__(self):
        return f'Message from {self.user.email} in {self.room.name} at {self.timestamp}'
    


