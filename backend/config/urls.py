from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse
from django.conf import settings
from django.conf.urls.static import static


def health(request):
    return JsonResponse({"status": "ok"})


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/health/', health),
    path('api/auth/', include('backend.apps.accounts.urls')),
    path('api/accounts/', include('backend.apps.accounts.admin_urls')),
    path('api/catalog/', include('backend.apps.catalog.urls')),
    path('api/inventory/', include('backend.apps.inventory.urls')),
    path('api/orders/', include('backend.apps.orders.urls')),
    path('api/payments/', include('backend.apps.payments.urls')),
    path('api/pickup/', include('backend.apps.pickup.urls')),
    path('api/notifications/', include('backend.apps.notifications.urls')),
    path('api/search/', include('backend.apps.search.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
