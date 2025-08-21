# backend/posts/urls.py

from django.urls import path, include
from rest_framework_nested import routers
# UPDATED: Add ReactionViewSet to the import
from .views import PostViewSet, CommentViewSet, ReactionViewSet

router = routers.DefaultRouter()
router.register(r'', PostViewSet, basename='post')

comments_router = routers.NestedDefaultRouter(router, r'', lookup='post')
comments_router.register(r'comments', CommentViewSet, basename='post-comments')

reactions_router = routers.NestedDefaultRouter(router, r'', lookup='post')
reactions_router.register(r'reactions', ReactionViewSet, basename='post-reactions')

urlpatterns = [
    path('', include(router.urls)),
    path('', include(comments_router.urls)),
    path('', include(reactions_router.urls)),
]