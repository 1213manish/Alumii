# Alumii Project Report

## Academia–Industry Career Collaboration Portal

**Prepared by:** Student name(s) and registration number(s)
**Prepared for:** Faculty / course details to be completed by the student
**Report updated:** 2 December 2026
**GitHub repository:** [github.com/1213manish/alumiii2](https://github.com/1213manish/alumiii2)

> This report describes the current implementation in the repository. It replaces the earlier draft, which described a Laravel/MongoDB system and several modules that are not part of the current Django application.

## Revision History

| Date | Version | Description |
|:---|:---:|:---|
| 2 December 2026 | 2.0 | Updated report to match the Django and React career collaboration portal. |

## 1. Project Overview

Alumii is a web portal for collaboration between current students, alumni, and university administrators. Its main purpose is to help students discover opportunities that fit their skills, apply for jobs, and connect with alumni. Alumni can share job opportunities and community posts. Administrators manage accounts and review community content.

The portal includes a public landing page and a separate authenticated workspace. The authenticated interface uses a light visual theme with glass-style surfaces and supports desktop and mobile layouts.

### 1.1 Project Goals

- Match students with jobs and internships using the skills saved on their profiles.
- Let students track applications and their review status.
- Help students and alumni find one another and manage connection requests.
- Let alumni and administrators publish career and community content.
- Give administrators in-portal tools to manage users and moderate posts.

### 1.2 Scope

The implemented scope includes account registration and login, profile skills, a searchable alumni directory, connection requests, job postings and applications, stories and news, donation-request posts, and administrator tools.

Donation requests are community posts that require review. The application does not process donations or payments. Events, direct messaging, and mentorship scheduling are not part of the current implementation.

## 2. User Roles and Capabilities

| Role | Capabilities |
|:---|:---|
| Student | Maintain a profile and skills, browse matched or all opportunities, open job details, apply, review application statuses, browse alumni, send connection requests, and read approved community posts. |
| Alumni | Maintain a professional profile and skills, browse the alumni directory, view and respond to incoming connection requests, post jobs, review applications for their jobs, and submit stories, news, or donation requests for review. |
| Administrator | View portal metrics; create, edit, and delete users; change user roles, including promoting a user to administrator; remove job postings from the job board; post opportunities; and approve or reject submitted community posts. |

## 3. Functional Description

### 3.1 Accounts and Profiles

Users register as students or alumni and sign in with an email address and password. Administrators can also create accounts in the administrator workspace. Profile data includes the user's name, role, email, department, graduation year, current company, designation, biography, and skills.

The shared skill picker suggests skills already used in the portal. Users can select a suggestion or add a new skill. It is available during registration, while editing a profile, and while composing a job posting. Profile skills can be edited from the Skills section of the profile.

### 3.2 Job and Internship Portal

Job cards open a detail page when selected. The detail page shows the opportunity information and provides the relevant action for the user's role. Students can apply once per job and view their application statuses from their dashboard. Alumni can view applications for opportunities they posted.

The board supports text search and filters for skills, opportunity type, and location. Hybrid, remote, and on-site locations are grouped by work mode in the location filter. Other locations entered by job posters remain available as individual filter options.

Alumni and administrators can post jobs. Students cannot post jobs. Job forms support required skills, location, opportunity type, salary range, description, and an optional application deadline. The browser date control disallows past dates, and the Django API independently rejects a deadline earlier than the current local date. Administrators can remove a job posting from public listings; existing applications are retained.

### 3.3 Alumni Directory and Connections

The alumni directory can be searched by name, role, company, or skill, and filtered by department, graduation year, and company. Alumni profiles include professional details and skills.

Students can send connection requests from the directory. The request button changes to a blue “Request sent” state after submission. Alumni see incoming requests in the Connection requests area of the sidebar, with a count of pending requests. They can accept or decline a request. Students can view the status of requests they have sent.

### 3.4 Stories, News, and Donation Requests

Alumni and administrators can submit achievements, news, blog posts, and donation requests. New submissions are marked pending and do not appear in the public story list until an administrator approves them. Administrators can approve or reject submissions in the Post approvals section of the administrator workspace.

Donation requests are informational content posts only. There is no donation checkout, payment processing, or receipt generation.

### 3.5 Administrator Workspace

The administrator workspace is part of the React application. Administrators can:

- View high-level counts for users, students, alumni, active opportunities, and applications.
- Create student, alumni, or administrator accounts.
- Edit user details and roles, including changing a user's role to administrator.
- Remove user accounts, except that an administrator cannot delete their own account through the user list.
- Review and approve or reject stories, news, and donation-request posts.
- Remove active job postings from the board while retaining submitted applications.

The portal workspace does not direct administrators to the Django administration site.

## 4. System Architecture

Alumii uses a client-server architecture. The React single-page application sends JSON requests to the Django REST API. The API validates requests, applies role-based rules, and reads or updates the SQLite database.

```mermaid
flowchart LR
    Browser[React web client] -->|JSON over HTTP| API[Django REST Framework API]
    API --> DB[(SQLite database)]
    Browser -->|JWT access token| API
```

### 4.1 Technology Stack

| Layer | Technologies |
|:---|:---|
| Frontend | React 19, Vite 8, React Router, Tailwind CSS, Axios |
| Frontend state and requests | TanStack Query, Zustand |
| Backend | Django 5.2, Django REST Framework |
| Authentication | JSON Web Tokens using Simple JWT |
| Database | SQLite for local development |
| Icons and interface utilities | Lucide React, React Hot Toast, React Hook Form, Zod |

Exact dependency ranges are recorded in `backend/requirements.txt` and `frontend/package.json`.

## 5. Data Model

The Django application uses these main entities:

| Entity | Purpose and key relationships |
|:---|:---|
| User | Student, alumni, or administrator account; stores profile information and a many-to-many relationship with skills. |
| Skill | Reusable skill name associated with users and job postings. |
| Job | Opportunity with a poster, type, location, deadline, salary range, and required skills. `is_active` controls whether it appears on the job board. |
| Application | Connects a student to a job and stores the application status and cover letter. A student can apply only once to a given job. |
| Connection | Connects a requester to an alumni recipient and tracks pending, accepted, or declined status. |
| Story | Community post with a category and moderation status. Categories include achievement, news, blog, and donation request; statuses include pending, approved, and rejected. |

## 6. API Summary

The API base path is `/api/v1/`. Authentication uses access and refresh JWTs. The main routes include:

| Method | Route | Purpose |
|:---|:---|:---|
| POST | `/auth/register` | Register a student or alumni account. |
| POST | `/auth/login` | Obtain JWT tokens. |
| POST | `/auth/refresh` | Refresh an access token. |
| GET / PATCH | `/auth/me` | Read or update the current profile. |
| GET | `/skills` | List known skills for suggestions. |
| GET / POST | `/jobs` | List active jobs or create an authorized posting. |
| GET | `/jobs/{id}` | View job details. |
| POST | `/jobs/{id}/apply` | Apply to a job as a student. |
| GET | `/applications/mine` | List the current student's applications. |
| GET | `/directory` | Search and filter alumni. |
| POST | `/alumni/{id}/connect` | Create or retrieve a connection request. |
| GET | `/connections/requests` | List incoming alumni requests or the student's sent requests. |
| PATCH | `/connections/requests/{id}` | Accept or decline an incoming request as its alumni recipient. |
| GET / POST | `/stories` | List approved community posts or submit a post for review. |
| GET | `/admin/overview` | Read administrator metrics. |
| GET / POST | `/admin/users` | List or create users. |
| PATCH / DELETE | `/admin/users/{id}` | Edit or delete a user. |
| DELETE | `/admin/jobs/{id}` | Remove a job from the active board. |
| GET | `/admin/stories` | List community posts for administrator review. |
| PATCH | `/admin/stories/{id}/review` | Approve or reject a post. |

Administrator routes require an administrator account. Other routes enforce role-specific rules where relevant.

## 7. Local Setup

### 7.1 Backend

From the project root, run:

```powershell
cd backend
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo_data
python manage.py runserver 127.0.0.1:8000
```

### 7.2 Frontend

In another terminal, run:

```powershell
cd frontend
npm install
npm run dev
```

The frontend defaults to `http://127.0.0.1:8000/api/v1/`. To override the API address, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL`.

### 7.3 Demo Data

The `seed_demo_data` command creates demonstration accounts, alumni profiles, skills, jobs, applications, pending connection requests, and approved sample stories. The seeded demo password is `password`. The command refuses to run when Django `DEBUG` is disabled. Do not use the demo credentials in a deployed environment.

## 8. Security and Validation

- Django stores passwords using its password hashing system.
- JWT authentication is used for signed-in API requests.
- Administrator endpoints use Django's staff permission and administrator-role checks.
- Job creation is limited to alumni and administrators; applications are limited to students.
- Job deadlines are checked in both the browser form and the API serializer.
- Community posts are hidden from the public list until approved.
- User registration does not allow self-selection of the administrator role.

## 9. Verification

The current implementation was verified with:

- Frontend production build: `npm run build` — passed.
- Django system check: `python manage.py check` — passed.
- Migration consistency: `python manage.py makemigrations --check --dry-run` — no model changes were pending.
- Local migration `0002_connection_story_workflows` was applied to the development database.

These checks confirm that the project builds and Django configuration is valid. They are not a substitute for end-to-end testing in a deployed environment.

## 10. Limitations and Future Work

- The project currently uses SQLite for local development; a production database and deployment configuration have not been documented here.
- No public deployment URL is available in this report.
- Donation-request posts do not collect money or process payments.
- Event management, mentorship scheduling, direct messaging, email verification, and password recovery are outside the current Django implementation.
- Connection requests have in-app status and review; email or push notifications are not implemented.
- Production deployment should use environment-managed secrets, HTTPS, appropriate `DEBUG` and host settings, and production database configuration.

## 11. Repository and Deployment

**GitHub:** [https://github.com/1213manish/alumiii2](https://github.com/1213manish/alumiii2)
**Deployment:** No public deployment URL is currently available.

## Appendix A. Important Project Files

| Path | Contents |
|:---|:---|
| `backend/core/models.py` | Django data models. |
| `backend/core/serializers.py` | API validation and JSON representations. |
| `backend/core/views.py` | API behavior and role checks. |
| `backend/core/urls.py` | Versioned API routes. |
| `backend/core/management/commands/seed_demo_data.py` | Local demo data command. |
| `frontend/src/pages/` | User-facing pages for jobs, dashboard, profile, directory, stories, connections, and admin. |
| `frontend/src/components/SkillsPicker.jsx` | Shared skill suggestions and selection control. |
| `README.md` | Quick start instructions. |
