# Alumii - Academia and Industry Career Portal

Alumii helps students discover jobs matched to their skills and track applications. Alumni and administrators can post opportunities. The portal also includes an alumni directory, connection requests, and community stories and news.

## Stack

- React, Vite, and Tailwind CSS
- Django REST Framework with JWT authentication
- SQLite for local development

## Run locally

### 1. Start Django

```powershell
cd backend
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo_data
python manage.py runserver 127.0.0.1:8000
```

### 2. Start React in a second terminal

```powershell
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite. It uses port 3000 by default and chooses another available port if 3000 is busy. The frontend defaults to the local Django API at `http://127.0.0.1:8000/api/v1/`. To override it, copy `frontend/.env.example` to `frontend/.env` and update `VITE_API_URL`.

## Demo accounts

The seed command creates a student, an admin, and several alumni, plus sample jobs, application statuses, and stories. The demo password is `password` for all seeded accounts. Demo seeding is disabled when `DEBUG=0`.

## Main workflows

- Students maintain skills profiles, browse skill matches, apply, and review application statuses on their dashboard.
- Alumni maintain directory profiles, post jobs, review applications for their own jobs, send and receive connection requests, and publish stories.
- Administrators manage users and roles, remove job postings, review submitted stories, news, and donation requests, and post opportunities from the in-app Admin workspace.

The API is at `http://127.0.0.1:8000/api/v1/`. New community posts remain pending until an administrator approves them.
