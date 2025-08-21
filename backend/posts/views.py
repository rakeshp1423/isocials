# backend/posts/views.py

from rest_framework import viewsets, status
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.decorators import action
from .models import Post, Comment, Reaction
from .serializers import PostSerializer, CommentSerializer, ReactionSerializer
from rest_framework import serializers

class PostViewSet(viewsets.ModelViewSet):
    queryset = Post.objects.all()
    serializer_class = PostSerializer
    # NEW: Add parsers to handle file uploads
    parser_classes = [MultiPartParser, FormParser]

    def get_permissions(self):
        if self.action in ['list', 'retrieve', 'share']: # UPDATED: Allow 'share' for logged-in users
            permission_classes = [IsAuthenticated] if self.action == 'share' else [AllowAny]
            permission_classes = [AllowAny]
        else:
            permission_classes = [IsAuthenticated]
        return [permission() for permission in permission_classes]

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