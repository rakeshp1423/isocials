# backend/users/urls.py

from django.urls import path
from .views import (
    RequestOTPView, 
    VerifyOTPView, 
    UserDetailView, 
    CurrentUserView, 
    UpdateUserView, 
    FollowUserView, 
    UserSuggestionView
)

urlpatterns = [
    path('otp/request/', RequestOTPView.as_view(), name='request-otp'),
    path('otp/verify/', VerifyOTPView.as_view(), name='verify-otp'),
    path('suggestions/', UserSuggestionView.as_view(), name='user-suggestions'),
    
    # UPDATED: More specific URLs now come BEFORE the dynamic username URL
    path('me/', CurrentUserView.as_view(), name='current-user'),
    path('me/update/', UpdateUserView.as_view(), name='update-user'),
    
    # The dynamic URL is now last, so it doesn't incorrectly catch 'me' or 'suggestions'
    path('<str:username>/follow/', FollowUserView.as_view(), name='follow-user'),
    path('<str:username>/', UserDetailView.as_view(), name='user-detail'),
]