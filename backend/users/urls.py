# backend/users/urls.py

from django.urls import path
from .views import RequestOTPView, VerifyOTPView

urlpatterns = [
    path('otp/request/', RequestOTPView.as_view(), name='request-otp'),
    path('otp/verify/', VerifyOTPView.as_view(), name='verify-otp'),
]