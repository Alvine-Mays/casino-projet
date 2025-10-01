from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import RegisterView, LoginView, LogoutView, MeView, ChangePasswordView, StaffUsersListView, PasswordResetRequestView, PasswordResetConfirmView, GoogleLoginView
from .avatar_views import MeAvatarUploadView

urlpatterns = [
    path('register', RegisterView.as_view(), name='auth_register'),
    path('login', LoginView.as_view(), name='auth_login'),
    path('google', GoogleLoginView.as_view(), name='auth_google'),
    path('refresh', TokenRefreshView.as_view(), name='auth_refresh'),
    path('logout', LogoutView.as_view(), name='auth_logout'),
    path('me', MeView.as_view(), name='auth_me'),
    path('change-password', ChangePasswordView.as_view(), name='auth_change_password'),
    path('me/avatar', MeAvatarUploadView.as_view(), name='auth_me_avatar'),
    path('password-reset/request', PasswordResetRequestView.as_view(), name='auth_password_reset_request'),
    path('password-reset/confirm', PasswordResetConfirmView.as_view(), name='auth_password_reset_confirm'),
    # compat staff list endpoint
    path('staff/users', StaffUsersListView.as_view(), name='staff_users_list'),
]
