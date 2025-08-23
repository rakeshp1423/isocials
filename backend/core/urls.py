# backend/core/urls.py

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework.routers import DefaultRouter # NEW
from posts.views import FeedViewSet # NEW

# NEW: Create a main router for top-level endpoints
router = DefaultRouter()
router.register(r'feed', FeedViewSet, basename='feed')

urlpatterns = [
    path("admin/", admin.site.urls),
    # UPDATED: The main router now provides /api/feed/
    path("api/", include(router.urls)), 
    # The posts app provides /api/posts/, /api/posts/1/comments/, etc.
    path("api/", include("posts.urls")), 
    path("api/users/", include("users.urls")),
    path("api/rooms/", include("rooms.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)