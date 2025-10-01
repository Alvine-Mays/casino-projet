from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth import authenticate
from django.utils import timezone
from .models import User, PasswordResetToken
import uuid


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'phone', 'role', 'first_name', 'last_name', 'must_change_password', 'avatar_url']


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)


class ProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'email', 'phone']
        extra_kwargs = {
            'email': {'required': False},
            'phone': {'required': False},
        }


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'phone', 'password']

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        # Par défaut role = client (valeur par défaut du modèle)
        user.set_password(password)
        user.save()
        return user


class AdminCreateUserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'phone', 'role', 'password', 'first_name', 'last_name', 'is_active']

    def validate_role(self, value):
        if value not in ['preparateur', 'caissier', 'admin', 'client']:
            raise serializers.ValidationError('role invalide')
        return value

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        if user.role in ['preparateur', 'caissier', 'admin']:
            user.is_staff = True
        user.must_change_password = True
        user.set_password(password)
        user.save()
        return user


class UserUpdateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False, allow_blank=False)

    class Meta:
        model = User
        fields = ['role', 'is_active', 'password']
        extra_kwargs = {
            'role': {'required': False},
            'is_active': {'required': False},
        }

    def validate_role(self, value):
        if value not in ['preparateur', 'caissier', 'admin', 'client']:
            raise serializers.ValidationError('role invalide')
        return value

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        for attr, val in validated_data.items():
            setattr(instance, attr, val)
        if password:
            instance.set_password(password)
            instance.must_change_password = True
        instance.save()
        return instance


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True)

    def validate_new_password(self, value):
        validate_password(value)
        return value

    def validate(self, attrs):
        user = self.context['request'].user
        if not user.check_password(attrs['old_password']):
            raise serializers.ValidationError({'old_password': ['Mot de passe actuel incorrect']})
        return attrs

    def save(self, **kwargs):
        user = self.context['request'].user
        user.set_password(self.validated_data['new_password'])
        user.must_change_password = False
        user.save(update_fields=['password', 'must_change_password'])
        return user


class PasswordResetRequestSerializer(serializers.Serializer):
    identifier = serializers.CharField()

    def save(self, **kwargs):
        ident = self.validated_data['identifier']
        user = User.objects.filter(email__iexact=ident).first() or User.objects.filter(username__iexact=ident).first()
        if not user:
            return None
        token = uuid.uuid4().hex
        prt = PasswordResetToken.objects.create(
            user=user,
            token=token,
            expires_at=timezone.now() + timezone.timedelta(hours=1),
        )
        return prt


class PasswordResetConfirmSerializer(serializers.Serializer):
    token = serializers.CharField()
    new_password = serializers.CharField(write_only=True)

    def validate_new_password(self, value):
        validate_password(value)
        return value

    def save(self, **kwargs):
        tok = self.validated_data['token']
        prt = PasswordResetToken.objects.filter(token=tok).first()
        if not prt or not prt.is_valid():
            raise serializers.ValidationError({'token': ['Token invalide ou expiré']})
        user = prt.user
        user.set_password(self.validated_data['new_password'])
        user.must_change_password = False
        user.save(update_fields=['password', 'must_change_password'])
        prt.used_at = timezone.now()
        prt.save(update_fields=['used_at'])
        return user
