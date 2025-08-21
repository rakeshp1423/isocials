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

    # Tell Django to use our custom manager
    objects = UserManager()

    # Set the email field as the unique identifier for login
    USERNAME_FIELD = "email"
    # Fields required when creating a user via createsuperuser
    REQUIRED_FIELDS = ["username"]

    def __str__(self):
        return self.email