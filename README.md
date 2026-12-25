# PLEXAR SUTRA — Full-Stack OTT Content Platform & Team Workspace

A production-ready full-stack web application converted from the original Plexar Sutra static site, preserving the exact UI, colors, typography, layout, and Supabase database integration.

## Architecture & Project Structure

```text
fullstack plexar/
├── frontend/                  # React.js + Vite + React Router + Axios
│   ├── public/
│   ├── src/
│   │   ├── assets/            # awareness.jpg, education.jpg, infotainment.jpg
│   │   ├── components/        # AuthModal, FilePreviewModal, TopicDeliverablesModal, etc.
│   │   │   └── dashboard/     # Tab views (Overview, Upload, Work History, Pillars, Tasks, Team, Library, Profile, Admin)
│   │   ├── data/              # Master content catalog (27 Awareness, 51 Education, 80 Infotainment)
│   │   ├── pages/             # LandingPage, DashboardPage
│   │   ├── services/          # Axios API client (src/services/api.js)
│   │   ├── styles/            # Preserved CSS design system (src/styles/index.css)
│   │   ├── utils/             # Blob/file download & localStorage helpers
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
│
├── backend/                   # Node.js + Express.js REST API (Vercel serverless-compatible)
│   ├── config/                # Supabase client configuration (config/supabase.js)
│   ├── controllers/           # auth, profiles, works, tasks, announcements controllers
│   ├── middleware/            # JWT auth, admin guard, input validation, error handling
│   ├── routes/                # Express REST routes (/api/auth, /api/profiles, /api/works, /api/tasks, /api/announcements)
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   └── vercel.json
│
├── .gitignore
└── README.md
```

## Existing Supabase Tables Preserved

This application connects to your existing Supabase project (`SUPABASE_URL`) from the backend using `SUPABASE_SERVICE_ROLE_KEY` (never exposed to the frontend) and uses your existing tables without recreating or altering them:

- `profiles` (`id`, `name`, `email`, `password`, `role`, `title`, `bio`, `joined`, `created_at`)
- `works` (`id`, `title`, `pillar`, `topic`, `owner_id`, `owner_name`, `date`, `notes`, `file_name`, `link`, `status`, `feedback`, `created_at`)
- `tasks` (`id`, `title`, `assignee_id`, `assignee_name`, `priority`, `due`, `status`, `created_at`)
- `announcements` (`id`, `text`, `by`, `date`, `created_at`)

---

## Local Development Setup

### Prerequisites
- Node.js 18+ and npm installed

### 1. Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env` from `backend/.env.example`:

```env
PORT=5000
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_or_secret_key
JWT_SECRET=replace_with_a_strong_random_secret
FRONTEND_URL=http://localhost:5173
```

Start the backend server:

```bash
npm run dev
```

The API will run at `http://localhost:5000/api` (health check: `GET http://localhost:5000/api/health`).

### 2. Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env` from `frontend/.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the Vite dev server:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Deployment on Vercel

Deploy `backend/` and `frontend/` as two separate Vercel projects from the same repository.

### 1. Deploy Backend to Vercel
1. Create a new Vercel project and set the **Root Directory** to `backend`.
2. Vercel will automatically detect `backend/vercel.json` and deploy `server.js` as a serverless Express API.
3. Add the following **Environment Variables** in Vercel Project Settings:
   - `SUPABASE_URL`: Your Supabase project URL
   - `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase secret/service-role key
   - `JWT_SECRET`: A strong random string for signing session JWTs
   - `FRONTEND_URL`: Your deployed frontend URL (e.g. `https://plexar-sutra.vercel.app`) — you can add this after deploying the frontend and redeploy.
4. Copy the deployed backend URL (e.g. `https://plexar-sutra-api.vercel.app`).

### 2. Deploy Frontend to Vercel
1. Create a second Vercel project and set the **Root Directory** to `frontend`.
2. Framework Preset: **Vite** (Build Command: `npm run build`, Output Directory: `dist`).
3. `frontend/vercel.json` is included so React Router client-side routes (`/dashboard/overview`, etc.) resolve cleanly.
4. Add the following **Environment Variable** in Vercel Project Settings:
   - `VITE_API_URL`: `https://your-backend-domain.vercel.app/api`
5. Deploy! Then ensure `FRONTEND_URL` in the backend Vercel project matches your frontend URL so CORS allows requests.

---

## REST API Endpoints

- `GET /api/health` — API health check
- `POST /api/auth/login` — Sign in with email & password (returns JWT + user)
- `POST /api/auth/signup` — Register new Member or Admin profile
- `GET /api/auth/me` — Get current authenticated user
- `GET /api/profiles` — List team profiles
- `PATCH /api/profiles/:id` — Update profile name, title, or bio
- `GET /api/works` — List all work deliverables
- `POST /api/works` — Upload new work deliverable (supports file data URL up to 4 MB and/or external link)
- `PATCH /api/works/:id` — Review/update status & feedback (Admin) or attach PDF (Owner/Admin)
- `DELETE /api/works/:id` — Delete work upload (Owner/Admin)
- `GET /api/tasks` — List tasks (Admin sees all; Members see assigned tasks)
- `POST /api/tasks` — Assign a new task (Admin only)
- `PATCH /api/tasks/:id` — Update task status (`Open`, `In Progress`, `Done`)
- `GET /api/announcements` — Fetch latest team announcement
- `POST /api/announcements` — Broadcast new announcement (Admin only)
  