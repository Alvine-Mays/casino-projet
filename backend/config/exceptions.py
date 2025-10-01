import uuid
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status
from rest_framework.exceptions import AuthenticationFailed, NotAuthenticated, PermissionDenied, ValidationError
from django.http import Http404


def _err(code, message, status_code, details=None, request=None):
    rid = getattr(request, 'request_id', None) or str(uuid.uuid4())
    payload = {
        'status': status_code,
        'code': code,
        'message': message,
        'details': details or {},
        'request_id': rid,
        'detail': message,  # compat DRF clients/tests
    }
    return Response(payload, status=status_code)


def custom_exception_handler(exc, context):
    request = context.get('request')
    if isinstance(exc, NotAuthenticated):
        return _err('AUTH_REQUIRED', 'Authentification requise', status.HTTP_401_UNAUTHORIZED, request=request)
    if isinstance(exc, AuthenticationFailed):
        return _err('AUTH_INVALID', 'Identifiants invalides', status.HTTP_401_UNAUTHORIZED, request=request)
    if isinstance(exc, PermissionDenied):
        return _err('PERMISSION_DENIED', 'Accès refusé', status.HTTP_403_FORBIDDEN, request=request)
    if isinstance(exc, Http404):
        return _err('NOT_FOUND', 'Ressource introuvable', status.HTTP_404_NOT_FOUND, request=request)
    if isinstance(exc, ValidationError):
        details = exc.detail if isinstance(exc.detail, dict) else {'non_field_errors': exc.detail}
        return _err('VALIDATION_ERROR', 'Erreur de validation', status.HTTP_400_BAD_REQUEST, details=details, request=request)
    resp = exception_handler(exc, context)
    if resp is None:
        return _err('SERVER_ERROR', 'Erreur interne', status.HTTP_500_INTERNAL_SERVER_ERROR, request=request)
    details = resp.data if isinstance(resp.data, dict) else {'detail': resp.data}
    return _err('ERROR', 'Requête invalide', resp.status_code, details=details, request=request)
