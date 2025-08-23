# backend/users/views.py

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, generics
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from django.db.models import Q
from .serializers import EmailSerializer, VerifyOTPSerializer, UserSerializer, UserProfileUpdateSerializer
from .models import User, Follow
import random
from django.core.cache import cache

class RequestOTPView(APIView):
    def post(self, request):
        serializer = EmailSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            otp = ''.join([str(random.randint(0, 9)) for _ in range(6)])

            print(f"OTP for {email}: {otp}")

            cache.set(f'otp_{email}', otp, timeout=300)

            return Response({"message": "OTP sent successfully."}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class VerifyOTPView(APIView):
    def post(self, request):
        serializer = VerifyOTPSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            otp = serializer.validated_data['otp']

            cached_otp = cache.get(f'otp_{email}')
            
            if cached_otp is None:
                return Response({"error": "OTP not found or expired."}, status=status.HTTP_400_BAD_REQUEST)
            
            if otp != cached_otp:
                return Response({"error": "Invalid OTP."}, status=status.HTTP_400_BAD_REQUEST)
            
            username = email.split('@')[0]
            user, created = User.objects.get_or_create(
                email=email,
                defaults={'username': username, 'is_verified': True}
            )

            if not user.is_verified:
                user.is_verified = True
                user.save()

            cache.delete(f'otp_{email}')

            refresh = RefreshToken.for_user(user)
            # Pass the request context to the serializer
            user_serializer = UserSerializer(user, context={'request': request})

            return Response({
                'user': user_serializer.data,
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }, status=status.HTTP_200_OK)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class UserDetailView(generics.RetrieveAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [AllowAny]
    lookup_field = 'username'

class CurrentUserView(generics.RetrieveAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user

# backend/users/views.py

class UpdateUserView(generics.UpdateAPIView):
    serializer_class = UserProfileUpdateSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get_object(self):
        return self.request.user

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)

        # IMPORTANT: Return the data using the READ serializer to get full URLs
        read_serializer = UserSerializer(instance, context={'request': request})
        return Response(read_serializer.data)

class FollowUserView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, username, format=None):
        try:
            user_to_follow = User.objects.get(username=username)
        except User.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)

        if user_to_follow == request.user:
            return Response({'error': 'You cannot follow yourself.'}, status=status.HTTP_400_BAD_REQUEST)

        follow, created = Follow.objects.get_or_create(follower=request.user, followed=user_to_follow)

        if not created:
            follow.delete()
            return Response({'status': 'unfollowed'})
        
        return Response({'status': 'followed'})

class UserSuggestionView(generics.ListAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        following = Follow.objects.filter(follower=self.request.user).values_list('followed_id', flat=True)
        return User.objects.exclude(Q(id=self.request.user.id) | Q(id__in=following))[:10]