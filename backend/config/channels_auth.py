import urllib.parse
from django.contrib.auth.models import AnonymousUser
from channels.db import database_sync_to_async
from rest_framework_simplejwt.tokens import AccessToken
from backend.apps.accounts.models import User


@database_sync_to_async
def _get_user(user_id):
    try:
        return User.objects.get(id=user_id)
    except User.DoesNotExist:
        return None


class JWTAuthMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        query = scope.get('query_string', b'').decode('utf-8')
        params = urllib.parse.parse_qs(query)
        token = None
        if 'token' in params and params['token']:
            token = params['token'][0]
        # Optionally also try headers (not standard in WS handshake)
        if not token:
            headers = dict(scope.get('headers', []))
            auth = headers.get(b'authorization')
            if auth and auth.lower().startswith(b'bearer '):
                token = auth.split()[1].decode('utf-8')
        user = AnonymousUser()
        if token:
            try:
                at = AccessToken(token)
                uid = at.get('user_id')
                u = await _get_user(uid)
                if u and (u.role in ('preparateur','caissier','admin') or u.is_staff):
                    user = u
            except Exception:
                pass
        scope['user'] = user
        return await self.app(scope, receive, send)
