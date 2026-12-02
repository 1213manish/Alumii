# Django API

Django REST Framework backend for Alumii.

## Local setup

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo_data
python manage.py runserver 127.0.0.1:8000
```

The API prefix is `/api/v1/`. Authentication uses JWT access tokens. SQLite is the local development database. Django admin is available at `/admin/`.

Demo data is created only when `DEBUG=1`. Seeded accounts use the password `password`.

## Main endpoints

- `POST auth/register`, `POST auth/login`, `GET/PATCH auth/me`
- `GET skills`, `GET/POST jobs` (search by `skill`, `type`, and `location`), `GET jobs/{id}`, `POST jobs/{id}/apply`, `GET jobs/{id}/applications`
- `GET applications/mine`, `PATCH applications/{id}`, `GET admin/overview` (admin only)
- `GET directory`, `GET alumni/{id}`, `POST alumni/{id}/connect`
- `GET/POST stories`, `GET stories/{id}`
