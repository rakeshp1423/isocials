# backend/posts/urls.py

from django.urls import path, include
from rest_framework_nested import routers
from .views import PostViewSet, CommentViewSet, ReactionViewSet, CommentReactionViewSet

# This router now ONLY handles /posts/ and its nested routes
router = routers.SimpleRouter()
router.register(r'posts', PostViewSet, basename='post')

comments_router = routers.NestedDefaultRouter(router, r'posts', lookup='post')
comments_router.register(r'comments', CommentViewSet, basename='post-comments')

reactions_router = routers.NestedDefaultRouter(router, r'posts', lookup='post')
reactions_router.register(r'reactions', ReactionViewSet, basename='post-reactions')

comment_reactions_router = routers.NestedSimpleRouter(comments_router, r'comments', lookup='comment')
comment_reactions_router.register(r'reactions', CommentReactionViewSet, basename='comment-reactions')


urlpatterns = [
    path('', include(router.urls)),
    path('', include(comments_router.urls)),
    path('', include(reactions_router.urls)),
    path('', include(comment_reactions_router.urls)),
]