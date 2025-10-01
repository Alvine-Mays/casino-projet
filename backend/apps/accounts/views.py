from rest_framework import status, permissions, generics, filters
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q
from .serializers import UserSerializer, LoginSerializer, AdminCreateUserSerializer, UserUpdateSerializer, ChangePasswordSerializer, RegisterSerializer, PasswordResetRequestSerializer, PasswordResetConfirmSerializer
from .models import User
from .permissions import IsAdmin
from .google import verify_google_id_token


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        }, status=status.HTTP_201_CREATED)


class GoogleLoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        id_token = request.data.get('id_token')
        data = verify_google_id_token(id_token or '')
        if not data:
            return Response({'detail': 'Token Google invalide'}, status=status.HTTP_400_BAD_REQUEST)
        email = (data.get('email') or '').lower()
        name = data.get('name') or ''
        user = User.objects.filter(email__iexact=email).first()
        if not user:
            base_username = email.split('@')[0] or 'user'
            username = base_username
            i = 1
            while User.objects.filter(username=username).exists():
                i += 1
                username = f"{base_username}{i}"
            user = User.objects.create(username=username, email=email, role='client')
            if name:
                parts = name.split(' ', 1)
                user.first_name = parts[0]
                if len(parts) > 1:
                    user.last_name = parts[1]
                user.save(update_fields=['first_name','last_name'])
        refresh = RefreshToken.for_user(user)
        return Response({'access': str(refresh.access_token), 'refresh': str(refresh), 'user': UserSerializer(user).data})


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        token_serializer = TokenObtainPairSerializer(data=serializer.validated_data)
        token_serializer.is_valid(raise_exception=True)
        user = User.objects.filter(username=serializer.validated_data['username']).first()
        refresh = token_serializer.validated_data['refresh']
        access = token_serializer.validated_data['access']
        return Response({'access': access, 'refresh': refresh, 'user': UserSerializer(user).data}, status=status.HTTP_200_OK)


class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        rt = request.data.get('refresh')
        if not rt:
            return Response({'detail': 'refresh requis'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            token = RefreshToken(rt)
            token.blacklist()
        except Exception:
            pass
        return Response(status=status.HTTP_204_NO_CONTENT)


class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        from .serializers import ProfileUpdateSerializer
        s = ProfileUpdateSerializer(instance=request.user, data=request.data, partial=True)
        s.is_valid(raise_exception=True)
        s.save()
        return Response({'status': 'success', 'message': 'Profil mis à jour', 'data': UserSerializer(request.user).data})


class ChangePasswordView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({'status': 'ok'})


class PasswordResetRequestView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        s = PasswordResetRequestSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        prt = s.save()
        # send email (mock)
        try:
            from backend.apps.notifications.email import send_email
            if prt and prt.user.email:
                staff_url = request.build_absolute_uri('/')
                link = f"{staff_url}reset-password?token={prt.token}"
                send_email(prt.user.email, 'Réinitialisation du mot de passe', f"Cliquez pour réinitialiser: {link}")
        except Exception:
            pass
        return Response({'status': 'ok'})


class PasswordResetConfirmView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        s = PasswordResetConfirmSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        s.save()
        return Response({'status': 'ok'})


class AdminUsersListCreateView(generics.ListCreateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdmin]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['username', 'email', 'phone', 'first_name', 'last_name']
    ordering = ['-id']
    filterset_fields = ['role', 'is_active']

    def get_queryset(self):
        qs = User.objects.all().order_by('-id')
        q = self.request.query_params.get('q')
        if q:
            qs = qs.filter(
                Q(username__icontains=q) |
                Q(email__icontains=q) |
                Q(phone__icontains=q) |
                Q(first_name__icontains=q) |
                Q(last_name__icontains=q)
            )
        return qs

    def get_serializer_class(self):
        if self.request.method.lower() == 'post':
            return AdminCreateUserSerializer
        return UserSerializer


class AdminUserUpdateView(generics.RetrieveUpdateDestroyAPIView):
    queryset = User.objects.all()
    serializer_class = UserUpdateSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdmin]
    http_method_names = ['get','patch','delete']


class StaffUsersListView(generics.ListAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['username', 'email', 'phone', 'first_name', 'last_name']
    ordering = ['-id']
    filterset_fields = ['role']

    def get_queryset(self):
        qs = User.objects.all().order_by('-id')
        q = self.request.query_params.get('q')
        if q:
            qs = qs.filter(
                Q(username__icontains=q) |
                Q(email__icontains=q) |
                Q(phone__icontains=q) |
                Q(first_name__icontains=q) |
                Q(last_name__icontains=q)
            )
        return qs
