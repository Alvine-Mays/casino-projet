from django.urls import path
from .views import AdminUsersListCreateView, AdminUserUpdateView

urlpatterns = [
    path('admin/users', AdminUsersListCreateView.as_view(), name='admin_users_list_create'),
    path('admin/users/<int:pk>', AdminUserUpdateView.as_view(), name='admin_user_update'),
]
