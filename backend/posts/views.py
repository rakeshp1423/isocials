# backend/posts/views.py

from rest_framework import viewsets, status, generics
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.decorators import action
from .models import Post, Comment, Reaction, CommentReaction
from users.models import Follow
from .serializers import PostSerializer, CommentSerializer, ReactionSerializer
from rest_framework import serializers
from django.db.models import Q

class FeedViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = PostSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # Get the users that the current user is following
        followed_users_ids = Follow.objects.filter(follower=self.request.user).values_list('followed_id', flat=True)
        # Filter posts to only include those from the followed users
        return Post.objects.filter(
            Q(author__in=followed_users_ids) | Q(author=self.request.user)
        ).distinct().order_by('-created_at')


class PostViewSet(viewsets.ModelViewSet):
    queryset = Post.objects.all()
    serializer_class = PostSerializer
    # NEW: Add parsers to handle file uploads
    parser_classes = [MultiPartParser, FormParser]

    def get_permissions(self):
        """
        Instantiates and returns the list of permissions that this view requires.
        """
        # Allow anyone to view posts (list or detail)
        if self.action in ['list', 'retrieve']:
            self.permission_classes = [AllowAny]
        # Require authentication for all other actions
        else:
            self.permission_classes = [IsAuthenticated]
        return super().get_permissions()

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    @action(detail=True, methods=['post'])
    def share(self, request, pk=None):
        """Increments the share count of a post."""
        post = self.get_object()
        post.share_count += 1
        post.save()
        return Response({'status': 'post shared', 'share_count': post.share_count})

class CommentViewSet(viewsets.ModelViewSet):
    queryset = Comment.objects.all()
    serializer_class = CommentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return self.queryset.filter(post_id=self.kwargs.get('post_pk'))

    def perform_create(self, serializer):
        serializer.save(
            author=self.request.user,
            post_id=self.kwargs.get('post_pk')
        )

class ReactionViewSet(viewsets.ModelViewSet):
    queryset = Reaction.objects.all()
    serializer_class = ReactionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return self.queryset.filter(post_id=self.kwargs.get('post_pk'))

    def perform_create(self, serializer):
        post_id = self.kwargs.get('post_pk')
        existing_reaction = Reaction.objects.filter(post_id=post_id, user=self.request.user).first()
        
        if existing_reaction:
            if existing_reaction.reaction_type == serializer.validated_data['reaction_type']:
                existing_reaction.delete()
                raise serializers.ValidationError({"detail": "Reaction removed."}, code=status.HTTP_204_NO_CONTENT)
            else:
                existing_reaction.reaction_type = serializer.validated_data['reaction_type']
                existing_reaction.save()
                serializer.instance = existing_reaction
        else:
            serializer.save(user=self.request.user, post_id=post_id)


class CommentReactionViewSet(viewsets.ModelViewSet):
    queryset = CommentReaction.objects.all()
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        comment_id = self.kwargs.get('comment_pk')
        reaction_type = self.request.data.get('reaction_type', 'LIKE')
        
        existing_reaction = CommentReaction.objects.filter(comment_id=comment_id, user=self.request.user).first()
        
        if existing_reaction:
            if existing_reaction.reaction_type == reaction_type:
                existing_reaction.delete()
                raise serializers.ValidationError({"detail": "Reaction removed."}, code=status.HTTP_204_NO_CONTENT)
            else:
                existing_reaction.reaction_type = reaction_type
                existing_reaction.save()
                serializer.instance = existing_reaction
        else:
            serializer.save(user=self.request.user, comment_id=comment_id, reaction_type=reaction_type)