# backend/posts/serializers.py

from rest_framework import serializers
from django.db.models import Count
from .models import Post, Hashtag, Comment, Reaction
from users.serializers import UserSerializer

class HashtagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Hashtag
        fields = ['name']

class ReactionSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    class Meta:
        model = Reaction
        fields = ['id', 'user', 'reaction_type']

class CommentSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    replies = serializers.SerializerMethodField()

    class Meta:
        model = Comment
        fields = ['id', 'author', 'content', 'parent', 'replies', 'created_at']

    def get_replies(self, obj):
        if obj.replies.exists():
            return CommentSerializer(obj.replies.all(), many=True).data
        return None

class PostSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    hashtags = serializers.SlugRelatedField(
        many=True,
        slug_field='name',
        queryset=Hashtag.objects.all(),
        required=False
    )
    comments = serializers.SerializerMethodField()
    reactions = serializers.SerializerMethodField()
    # UPDATED: media_file is now read-only, its URL will be included automatically
    media_file = serializers.FileField(read_only=True)
    share_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Post
        # UPDATED: Changed media_url to media_file
        fields = ['id', 'author', 'content', 'media_type', 'media_file', 'hashtags', 'comments', 'reactions', 'created_at', 'share_count']

    def get_comments(self, obj):
        top_level_comments = obj.comments.filter(parent__isnull=True)
        return CommentSerializer(top_level_comments, many=True).data

    def get_reactions(self, obj):
        return obj.reactions.values_list('reaction_type').annotate(count=Count('reaction_type')).values('reaction_type', 'count')

    def create(self, validated_data):
        hashtag_data = validated_data.pop('hashtags', [])
        # NEW: Handle file data from the context
        request = self.context.get('request')
        media_file = request.FILES.get('media_file')
        
        post = Post.objects.create(media_file=media_file, **validated_data)
        
        for tag_name in hashtag_data:
            tag, created = Hashtag.objects.get_or_create(name=tag_name.lower())
            post.hashtags.add(tag)
        return post