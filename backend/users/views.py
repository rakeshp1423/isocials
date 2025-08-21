from django.shortcuts import render

# Create your views here.
# backend/users/views.py

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from .serializers import EmailSerializer, VerifyOTPSerializer, UserSerializer
from .models import User
import random

class RequestOTPView(APIView):
    def post(self, request):
        serializer = EmailSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            otp = ''.join([str(random.randint(0, 9)) for _ in range(6)])

            # For development: print OTP to console
            # In production: you would email this OTP to the user
            print(f"OTP for {email}: {otp}")

            # Store the OTP in the user's session
            request.session['otp'] = otp
            request.session['otp_email'] = email

            return Response({"message": "OTP sent successfully."}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class VerifyOTPView(APIView):
    def post(self, request):
        serializer = VerifyOTPSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            otp = serializer.validated_data['otp']

            # Retrieve OTP from session
            session_otp = request.session.get('otp')
            session_email = request.session.get('otp_email')

            if session_otp is None or session_email is None:
                return Response({"error": "OTP not found or expired."}, status=status.HTTP_400_BAD_REQUEST)
            
            if email != session_email or otp != session_otp:
                return Response({"error": "Invalid OTP or email."}, status=status.HTTP_400_BAD_REQUEST)
            
            # OTP is correct, find or create the user
            # We use a default username based on the email prefix
            username = email.split('@')[0]
            user, created = User.objects.get_or_create(
                email=email,
                defaults={'username': username, 'is_verified': True}
            )

            if not user.is_verified:
                user.is_verified = True
                user.save()

            # Clean up session
            del request.session['otp']
            del request.session['otp_email']

            # Generate JWT tokens
            refresh = RefreshToken.for_user(user)
            user_serializer = UserSerializer(user)

            return Response({
                'user': user_serializer.data,
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)