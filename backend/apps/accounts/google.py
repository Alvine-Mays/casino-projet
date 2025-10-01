import requests
from django.conf import settings


def verify_google_id_token(id_token: str) -> dict | None:
    try:
        # Simple verification via tokeninfo endpoint
        r = requests.get('https://oauth2.googleapis.com/tokeninfo', params={'id_token': id_token}, timeout=5)
        if r.status_code != 200:
            return None
        data = r.json()
        # Optional: verify audience matches configured client id if provided
        aud = data.get('aud') or data.get('audience')
        expected = getattr(settings, 'GOOGLE_CLIENT_ID', None)
        if expected and aud != expected:
            return None
        return data
    except Exception:
        return None
