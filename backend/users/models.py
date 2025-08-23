# backend/users/models.py

from django.db import models
from django.contrib.auth.models import AbstractUser
from .managers import UserManager

class User(AbstractUser):
    # We don't need first_name and last_name for this app
    first_name = None
    last_name = None

    email = models.EmailField(unique=True)
    username = models.CharField(max_length=150, unique=True) # Still useful for a display name
    is_verified = models.BooleanField(default=False)
    bio = models.TextField(blank=True, null=True)
    profile_picture = models.FileField(upload_to='profile_pics/', blank=True, null=True)
    banner_image = models.FileField(upload_to='banner_images/', blank=True, null=True)

    # Tell Django to use our custom manager
    objects = UserManager()

    # Set the email field as the unique identifier for login
    USERNAME_FIELD = "email"
    # Fields required when creating a user via createsuperuser
    REQUIRED_FIELDS = ["username"]

    def __str__(self):
        return self.email
    
class Follow(models.Model):
    # The user who is doing the following
    follower = models.ForeignKey(User, related_name='following', on_delete=models.CASCADE)
    # The user who is being followed
    followed = models.ForeignKey(User, related_name='followers', on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        # A user can only follow another user once
        unique_together = ('follower', 'followed')

    def __str__(self):
        return f'{self.follower.username} follows {self.followed.username}'