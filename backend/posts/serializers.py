# backend/posts/serializers.py

from rest_framework import serializers
from django.db.models import Count
from .models import Post, Hashtag, Comment, Reaction, CommentReaction
from users.models import Follow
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
    reactions = serializers.SerializerMethodField()
    is_hyped = serializers.SerializerMethodField()

    class Meta:
        model = Comment
        fields = ['id', 'author', 'content', 'parent', 'replies', 
                  'created_at', 'reactions', 'is_hyped'] # UPDATED

    def get_replies(self, obj):
        if obj.replies.exists():
            return CommentSerializer(obj.replies.all(), many=True, context=self.context).data
        return None

    # NEW: Method to get reaction counts for the comment
    def get_reactions(self, obj):
        return obj.reactions.values_list('reaction_type').annotate(count=Count('reaction_type')).values('reaction_type', 'count')

    # NEW: Method to check if the current user hyped this comment
    def get_is_hyped(self, obj):
        user = self.context['request'].user
        if user.is_authenticated:
            return CommentReaction.objects.filter(comment=obj, user=user, reaction_type='LIKE').exists()
        return False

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
    media_file = serializers.SerializerMethodField()
    share_count = serializers.IntegerField(read_only=True)
    # NEW: Add a field to check if the current user has hyped the post
    is_hyped = serializers.SerializerMethodField()

    class Meta:
        model = Post
        # UPDATED: Add 'is_hyped' to the fields list
        fields = ['id', 'author', 'content', 'media_type', 'media_file', 'hashtags', 
                'comments', 'reactions', 'share_count', 'created_at', 'is_hyped']
    def get_media_file(self, obj):
        if obj.media_file:
            request = self.context.get('request')
            return request.build_absolute_uri(obj.media_file.url)
        return None
    def get_comments(self, obj):
        top_level_comments = obj.comments.filter(parent__isnull=True)
        return CommentSerializer(top_level_comments, many=True, context=self.context).data

    def get_reactions(self, obj):
        return obj.reactions.values_list('reaction_type').annotate(count=Count('reaction_type')).values('reaction_type', 'count')

    # NEW: Method to get the hype status for the current user
    def get_is_hyped(self, obj):
        user = self.context['request'].user
        if user.is_authenticated:
            return Reaction.objects.filter(post=obj, user=user, reaction_type='LIKE').exists()
        return False

    def create(self, validated_data):
        hashtag_data = validated_data.pop('hashtags', [])
        request = self.context.get('request')
        media_file = request.FILES.get('media_file')
        
        post = Post.objects.create(media_file=media_file, **validated_data)
        
        for tag_name in hashtag_data:
            tag, created = Hashtag.objects.get_or_create(name=tag_name.lower())
            post.hashtags.add(tag)
        return post