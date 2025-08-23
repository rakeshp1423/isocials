# backend/users/serializers.py

from rest_framework import serializers
from .models import User, Follow


class UserProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['bio', 'profile_picture', 'banner_image']
class UserSerializer(serializers.ModelSerializer):
    followers_count = serializers.IntegerField(source='followers.count', read_only=True)
    following_count = serializers.IntegerField(source='following.count', read_only=True)
    is_following = serializers.SerializerMethodField()
    profile_picture = serializers.SerializerMethodField()
    banner_image = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "email", "username", "is_verified", "bio", 
                  "profile_picture", "banner_image", 
                  "followers_count", "following_count", "is_following"]
        
    def get_is_following(self, obj):
        # Check if the current user (from the request context) is following the profile user (obj)
        user = self.context['request'].user
        if user and user.is_authenticated:
            return Follow.objects.filter(follower=user, followed=obj).exists()
        return False
    def get_profile_picture(self, obj):
        if obj.profile_picture:
            request = self.context.get('request')
            return request.build_absolute_uri(obj.profile_picture.url)
        return None
    
    def get_banner_image(self, obj):
        if obj.banner_image:
            request = self.context.get('request')
            return request.build_absolute_uri(obj.banner_image.url)
        return None

class EmailSerializer(serializers.Serializer):
    email = serializers.EmailField()

class VerifyOTPSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6)