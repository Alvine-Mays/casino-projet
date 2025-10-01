from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from backend.apps.accounts.permissions import IsAdmin, IsPreparateur, IsAdminOrPreparateur
from .models import Category, Product, Price
from .serializers import CategorySerializer, ProductSerializer
from decimal import Decimal


class StaffCategoriesViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all().order_by('name')
    serializer_class = CategorySerializer

    def get_permissions(self):
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.IsAuthenticated(), IsAdminOrPreparateur()]
        return [permissions.IsAuthenticated(), IsAdmin()]


class StaffProductsViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all().select_related('category').order_by('name')
    serializer_class = ProductSerializer

    def get_permissions(self):
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.IsAuthenticated(), IsAdminOrPreparateur()]
        return [permissions.IsAuthenticated(), IsAdmin()]

    def create(self, request, *args, **kwargs):
        # support optional 'price'
        price = request.data.get('price')
        response = super().create(request, *args, **kwargs)
        if price not in [None, '']:
            try:
                p = Product.objects.get(id=response.data['id'])
                Price.objects.create(product=p, amount=Decimal(str(price)), is_current=True)
                response.data = ProductSerializer(p).data
            except Exception:
                pass
        return response

    def update(self, request, *args, **kwargs):
        # support updating price
        price = request.data.get('price')
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        if price not in [None, '']:
            try:
                Price.objects.create(product=instance, amount=Decimal(str(price)), is_current=True)
            except Exception:
                pass
        return Response(ProductSerializer(instance).data)
