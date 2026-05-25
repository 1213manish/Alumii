# 🌟 Alumii — Premium Alumni Association & Networking Portal

[![Laravel](https://img.shields.io/badge/Laravel-12.0-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)](https://laravel.com)
[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com)
[![Vite](https://img.shields.io/badge/Vite-Vite_8.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![JWT](https://img.shields.io/badge/JWT-Authentication-black?style=for-the-badge&logo=json-web-tokens&logoColor=white)](https://jwt.io)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

**Alumii** is a state-of-the-art, premium, and fully-featured Alumni Association & Networking Portal designed to bridge the gap between university students, alumni, and administrators. By combining a modern, hyper-interactive frontend with a robust, enterprise-grade backend, Alumii creates an ecosystem for professional networking, mentoring, job hunting, event hosting, and fundraising.

---

## 🏛️ Project Architecture

```mermaid
graph TD
    subgraph Frontend [Client-Side: React 19 + Vite]
        UI[Tailwind & Framer Motion UI] --> Zustand[Zustand State Store]
        UI --> ReactQuery[React Query Server State]
        ReactQuery --> Axios[Axios API Client]
    end

    subgraph Backend [REST API: Laravel 12]
        Axios --> Router[API Router & Route Middleware]
        Router --> JWT[JWT Auth Guard]
        Router --> RBAC[Spatie RBAC Guard]
        JWT --> Controllers[V1 API Controllers]
        RBAC --> Controllers
        Controllers --> DB[MongoDB Database via Moloquent]
        Controllers --> Cache[Redis Caching & Queue Worker]
    end
```

---

## 🚀 Key Features

Alumii is packed with top-tier corporate-level modules:

| Module | Core Capabilities |
| :--- | :--- |
| **🔐 Advanced JWT Auth** | Stateless JWT tokens, register, login, email verification, forgot & reset password, and session tracking. |
| **👥 Alumni Directory & Network** | Search and filter graduates by skills, graduation year, and location. Send connection requests and grow your professional network. |
| **💼 Career & Job Portal** | Job post creation, application handling, bookmarking, and location/skill-based talent sourcing. |
| **📅 Event Orchestration** | Create, approve, and display virtual/hybrid/on-campus events. Features RSVP tracking, capacity control, and image galleries. |
| **🤝 Structured Mentorship** | Mentor & mentee onboardings, direct request pipelines, meeting schedule managers, and feedback systems. |
| **💬 Direct Messaging & Chat** | Real-time conversation tracking, peer-to-peer secure private messaging, and unread badges. |
| **💝 Campaigns & Donations** | Raise capital for university infrastructure, process donations, track active campaigns, and export PDF receipts. |
| **📖 Success Stories & News** | A campus-wide achievements board, community blog, student showcase, and news articles with views & likes. |
| **🛡️ Unified Admin Console** | Role-based dashboard analytics, user verification & suspension, and event/job moderations. |

---

## 🛠️ Tech Stack & Ecosystem

### 💻 Frontend (React SPA)
- **Core Library:** [React 19](https://react.dev/) (Concurrent rendering and actions support)
- **Build Tool:** [Vite 8](https://vite.dev/) (Lightning-fast HMR and bundling)
- **Routing:** [React Router 7](https://reactrouter.com/) (New robust declarative routing)
- **State Management:** [Zustand](https://github.com/pmndrs/zustand) (Ultra-lightweight global client state)
- **Server Cache:** [TanStack React Query v5](https://tanstack.com/query) (Automatic caching, refetching, and pagination)
- **Styling:** [Tailwind CSS v3](https://tailwindcss.com/) with Form & Typography plugins
- **Animations:** [Motion (Framer Motion v12)](https://motion.dev/) & [GSAP 3](https://gsap.com/) for fluid transitions and micro-interactions
- **Charts & Reports:** [Recharts 3](https://recharts.org/) (Sleek interactive analytics)
- **Validation:** [React Hook Form](https://react-hook-form.com/) & [Zod](https://zod.dev/)

### ⚙️ Backend (RESTful API)
- **Framework:** [Laravel 12](https://laravel.com/) (Expressive syntax, premium MVC capabilities)
- **Database:** [MongoDB](https://www.mongodb.com/) (NoSQL document flexibility via `mongodb/laravel-mongodb`)
- **Caching & Queues:** [Redis](https://redis.io/) (High-performance caching and background worker queue)
- **Security:** [Tymon JWT Auth](https://github.com/tymondesigns/jwt-auth) (Stateless secure authentication)
- **Authorization:** [Spatie Laravel Permission](https://spatie.be/docs/laravel-permission) (Granular role-based controls)
- **API Docs:** [L5 Swagger OpenAPI 3.0](https://github.com/DarkaOnLine/L5-Swagger) (Auto-generated interactive API docs)

---

## 📁 Repository Directory Structure

```text
Alumii/
├── backend/                  # Laravel 12 API Source Code
│   ├── app/                  # Application Core (Controllers, Models, Middleware)
│   ├── bootstrap/            # Laravel Bootstrapper & App Configurations
│   ├── config/               # App Environment Config Files
│   ├── database/             # Migrations, Seeders, & Factories
│   ├── public/               # Public Entrypoints (index.php, Swagger assets)
│   ├── routes/               # API, Web, & Console routes
│   └── composer.json         # PHP Packages & Script Commands
│
└── frontend/                 # React 19 Client SPA
    ├── public/               # Static assets & favicon
    ├── src/                  # React components, hooks, pages, & stores
    │   ├── components/       # Reusable components & UI layout kits
    │   ├── hooks/            # Custom reusable React hooks
    │   ├── pages/            # Page layouts (Dashboard, Jobs, Directory, Auth)
    │   ├── routes/           # React Router Route configurations
    │   └── store/            # Zustand global storage stores
    └── package.json          # Node dependencies & Vite configurations
```

---

## 🚦 Getting Started

### Prerequisites
Make sure you have the following installed on your machine:
- PHP `^8.2`
- Composer
- Node.js `^18.0` or `^20.0`
- MongoDB Instance (Running locally or hosted via Atlas)
- Redis Server (Optional, but highly recommended for queues & cache)

---

### 1. Backend Setup (Laravel 12)

Navigate into the backend folder:
```bash
cd backend
```

1. **Install Dependencies:**
   ```bash
   composer install
   ```

2. **Configure Environment:**
   Copy the example environment file and configure your database/JWT configurations.
   ```bash
   cp .env.example .env
   ```
   *Edit `.env` and configure:*
   - `DB_CONNECTION=mongodb`
   - `DB_HOST=127.0.0.1`
   - `DB_PORT=27017`
   - `DB_DATABASE=alumii`
   - `JWT_SECRET=your_jwt_secret_here` (Generate using `php artisan jwt:secret`)

3. **Generate Application Key & JWT Secret:**
   ```bash
   php artisan key:generate
   php artisan jwt:secret
   ```

4. **Run Seeders:**
   Seed initial admin accounts, jobs, events, and success stories.
   ```bash
   php artisan db:seed
   ```

5. **Start Dev Server & Workers:**
   Our composer script automatically starts the PHP built-in server, background queue, tail logs, and Vite assets using `concurrently`:
   ```bash
   composer run dev
   ```

---

### 2. Frontend Setup (React 19 + Vite)

Navigate into the frontend folder:
```bash
cd ../frontend
```

1. **Install Node Packages:**
   ```bash
   npm install
   ```

2. **Configure Environment:**
   Configure your API URL endpoint:
   ```bash
   cp .env.example .env
   ```
   *Verify your API endpoint in `.env`:*
   ```env
   VITE_API_URL=http://localhost:8000/api/v1
   ```

3. **Launch Dev Server:**
   ```bash
   npm run dev
   ```
   The application will boot up at `http://localhost:5173`. Open it in your browser and start exploring!

---

## 📌 API Interactive Documentation (Swagger)

All API endpoints are documented using OpenAPI 3.0 via **L5 Swagger**.
Once the backend server is running, navigate to:
```text
http://127.0.0.1:8000/api/documentation
```
Here, you can test authentication, query directory endpoints, send messages, simulate RSVP bookings, and trigger admin dashboard analytics directly from the browser.

---

## 📝 License
This project is open-source software licensed under the [MIT License](LICENSE).
