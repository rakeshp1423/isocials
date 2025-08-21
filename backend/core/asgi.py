# backend/core/asgi.py

import os
from django.core.asgi import get_asgi_application
from channels.routing import ProtocolTypeRouter
from .middleware import TokenAuthMiddleware # NEW
import rooms.routing


os.environ.setdefault("DJANGO_SETTINGS_MODULE", "core.settings")
http_application = get_asgi_application()


application = ProtocolTypeRouter({
    "http": http_application,
    "websocket": TokenAuthMiddleware(
        URLRouter(
            rooms.routing.websocket_urlpatterns
        )
    ),
})