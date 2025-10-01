# Casino E-commerce — Front (Vite) ↔ Back (Django)

## Aperçu
- Backend: Django — http://127.0.0.1:8000 (dev)
- Frontend client (Vite): http://127.0.0.1:5173
- Frontend staff (Vite): http://127.0.0.1:5174
- Santé: `GET /api/health/` → `{ "status": "ok" }`

## Variables d’environnement
### Backend
Voir `backend/.env.sample` et copiez en `.env`.

Principales variables:
- `DEBUG`
- `SECRET_KEY`
- `ALLOWED_HOSTS`
- `JWT_ACCESS_MINUTES=15`
- `JWT_REFRESH_DAYS=7`
- `CORS_ALLOW_ALL` ou `CORS_ALLOWED_ORIGINS`
- `CSRF_TRUSTED_ORIGINS`
- `DB_ENGINE=sqlite3` (dev)
- `SQLITE_NAME`

### Frontend (Vite)
- `frontend/client/.env.development` → `VITE_API_URL=http://127.0.0.1:8000`
- `frontend/staff/.env.development` → `VITE_API_URL=http://127.0.0.1:8000`

## Installation rapide
### Backend
```
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers django-filter channels channels-redis python-json-logger redis celery requests pandas openpyxl
python manage.py migrate
python manage.py runserver 127.0.0.1:8000
```

### Frontend client
```
cd frontend/client
npm install
npm run dev
```

### Frontend staff
```
cd frontend/staff
npm install
npm run dev
```

## Authentification Staff (JWT)
Endpoints:
- `POST /api/auth/login` → `{ access, refresh, user }`
- `POST /api/auth/refresh` → `{ access }`
- `POST /api/auth/logout` → 204 + blacklist du refresh
- `GET  /api/auth/me` → utilisateur courant avec `must_change_password`
- `PATCH /api/auth/change-password` → change le mot de passe; enlève `must_change_password`
- `POST /api/auth/password-reset/request` → body: `{identifier}` (email/username), toujours 200
- `POST /api/auth/password-reset/confirm` → body: `{token,new_password}`
- `POST /api/auth/google` → body: `{id_token}` (Google One Tap), crée/connexion client

Par défaut, un compte administrateur est créé au migrate:
- username: `admin`
- password: `admin`
- role: `admin`
- must_change_password: `true`

## RBAC
Rôles: `preparateur`, `caissier`, `admin`.
- Commandes: préparateur (préparation/ready), caissier (remise). Admin a tous les droits.
- Produits/Catégories: lecture staff; création/modification/suppression admin.
- Stock: lecture staff; ajustements admin/préparateur.
- Utilisateurs: admin.
- Analytics: staff.

Permissions cibles: voir `backend/apps/accounts/permissions.py`.

## Comptes Staff (admin)
- `POST /api/accounts/admin/users` → créer un utilisateur staff
- `GET  /api/accounts/admin/users` → liste filtrable/paginée
- `PATCH /api/accounts/admin/users/:id` → changer rôle, activer/désactiver, réinitialiser mot de passe (champ `password`), force `must_change_password=true`.

## Erreurs unifiées
Réponses d’erreur:
```
{
  "status": <http status>,
  "code": "<ERR_CODE>",
  "message": "texte court",
  "details": { champ: [messages] },
  "request_id": "uuid"
}
```
Handler: `backend/config/exceptions.py`. Le `request_id` est propagé via l’en-tête `X-Request-ID`.

## Staff — Navigation
- Login: `/login`
- Changement de mot de passe forcé: `/force-password-change`
- Sections protégées: `/orders`, `/products`, `/inventory`, `/categories`, `/users`, `/analytics`
- Le menu s’adapte au rôle.

## Endpoints Staff clés
- Commandes: `/api/orders/staff/orders` (+ actions `prepare`, `ready`, `handover`)
- Inventaire: `/api/inventory/staff/inventory`, `PATCH /api/inventory/staff/inventory/:product_id`
- Catalogue: `/api/catalog/categories`, `/api/catalog/products`; staff: `/api/catalog/staff/*`
  - CRUD admin: `GET/POST/PUT/PATCH/DELETE /api/catalog/staff/products/` et `/api/catalog/staff/products/:id/` (trailing slash)
  - CRUD admin: `GET/POST/PUT/PATCH/DELETE /api/catalog/staff/categories/` et `/api/catalog/staff/categories/:id/`
  - Import/Upload conservés: `/api/catalog/staff/import`, `/api/catalog/staff/upload-*`
- Analytics: `/api/orders/staff/stats/*`
- WebSocket staff: `ws://<host>/ws/staff/orders/?token=<access>` (JWT requis)

## Authentification Google (client)

Principe: le frontend client récupère un id_token via Google Identity Services (One Tap/bouton), l’envoie à `POST /api/auth/google`, le backend vérifie le token côté Google et retourne `{ access, refresh, user }`. Si le compte n’existe pas, il est créé automatiquement en rôle `client`.

Important: l’auth Google est réservée aux comptes client. Les comptes staff (préparateur/caissier/admin) doivent être créés par l’admin et se connecter par mot de passe.

Étapes d’intégration
1) Créer un Client ID Google
- Allez sur https://console.cloud.google.com/
- Créez un projet (ou sélectionnez-en un)
- Configurez l’écran de consentement (type Externe), scopes par défaut (email, profile, openid)
- Créez des identifiants → ID client OAuth 2.0 → “Application Web”
- Authorized JavaScript origins (dev):
  - `http://localhost:5173`
  - `http://127.0.0.1:5173`
- Authorized JavaScript origins (prod):
  - `https://votre-domaine-client`
- Note: pour One Tap / bouton “Google Identity Services”, les redirect URIs ne sont pas nécessaires (flow ID token côté front).

2) Configurer les variables d’env
- Backend (`backend/.env`):
```
GOOGLE_CLIENT_ID=<votre_client_id_web>
```
- Frontend client (`frontend/client/.env.development`):
```
VITE_API_URL=http://127.0.0.1:8000
VITE_GOOGLE_CLIENT_ID=<votre_client_id_web>
```

3) Frontend client
- Le bouton Google est déjà intégré sur `SignIn` et `SignUp` via Google Identity Services (script `gsi/client`).
- À la réception du credential (`id_token`), le front appelle `POST /api/auth/google` et applique les tokens retournés.

4) Backend
- Endpoint: `POST /api/auth/google` body `{ id_token }`
- Vérification du token via `https://oauth2.googleapis.com/tokeninfo` (vérifie aussi l’audience si `GOOGLE_CLIENT_ID` est défini)
- Réponse: `{ access, refresh, user }`

5) Sécurité & bonnes pratiques
- Restreignez “Authorized JavaScript origins” aux domaines de confiance (dev + prod)
- Définissez `GOOGLE_CLIENT_ID` côté backend pour vérifier l’audience (aud)
- Staff: ne pas autoriser Google pour les comptes staff (provisionnement admin uniquement)
- Pour trafic élevé, vous pouvez migrer vers une vérification JWT locale des `id_token` en récupérant les clés publiques Google (JWKS) — `tokeninfo` reste suffisant pour un trafic modéré

6) Dépannage
- “Origin not allowed” → vérifiez les “Authorized JavaScript origins” (dev/prod)
- “id_token invalid” → vérifiez que c’est un token Google récent et que l’aud correspond au client id
- CORS/401 → vérifiez `CORS_ALLOWED_ORIGINS` et `VITE_API_URL`

7) Test rapide (dev)
- Backend: `python manage.py runserver 127.0.0.1:8000`
- Front client: `npm run dev` (http://127.0.0.1:5173)
- Ouvrez /signin → cliquez sur le bouton Google → connexion réussie et redirection

## Déploiement
Voir section déploiement existante. Lancer l’ASGI (Channels) et Celery si nécessaire.


