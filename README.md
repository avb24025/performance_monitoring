# Crystal People Lite

A simple internal tool for managing monthly performance check-ins for a team of 20 employees.

Built for the Crystal Group hiring assignment.

---

## Features

- **Manager login** — view all 20 team members, submit monthly performance reviews
- **All 20 employees can log in** — each employee sees only their own review history
- **Three score dimensions** — Output Quality, Attendance, Teamwork (1–5 each)
- **AI Performance Insights** — after every review, Groq LLM generates a structured summary, strengths, improvement areas, and an action plan visible on the employee dashboard
- **Smart Comment Assistant** — manager types a rough note, clicks "✨ Improve with AI", and the LLM rewrites it into a professional, specific performance comment instantly
- **Supabase backend** — all data persisted in PostgreSQL; credentials never leave the backend

---

## Technology Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 18, Vite, Tailwind CSS, Axios |
| Backend  | Python FastAPI, Pydantic v2         |
| Database | Supabase (PostgreSQL)               |
| AI       | Groq API (`allam-2-7b`)             |
| Auth     | JWT (python-jose) + bcrypt          |

---

## Database Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase dashboard.
3. Paste and run the contents of `backend/schema.sql` — creates both tables and seeds 20 employees.
4. Run the following to enable employee logins:

```sql
ALTER TABLE employees ADD COLUMN IF NOT EXISTS password_hash TEXT;
UPDATE employees
SET password_hash = '$2b$12$2LdekGHmOkcMbf9u14k09uqQGOcteWwS0g/Th/WiGkv6qsOxsfrPy'
WHERE role = 'employee';
```

5. Grant permissions to the service role:

```sql
GRANT ALL ON TABLE public.employees TO service_role;
GRANT ALL ON TABLE public.performance_reviews TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
```

6. Copy your project URL and **secret key** from **Project Settings → API Keys**.

---

## Environment Variables

### Backend — `backend/.env`

```
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-secret-key
JWT_SECRET_KEY=any-long-random-string
GROQ_API_KEY=your-groq-api-key
GROQ_MODEL=allam-2-7b
ALLOWED_ORIGINS=https://your-frontend.vercel.app
```

Get a free Groq API key at [console.groq.com](https://console.groq.com).

### Frontend — `frontend/.env`

```
VITE_API_BASE_URL=http://localhost:8000
```

---

## Running the Backend

```bash
cd backend
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

API available at `http://localhost:8000`.  
Interactive docs: `http://localhost:8000/docs`

---

## Running the Frontend

```bash
cd frontend
npm install
npm run dev
```

App available at `http://localhost:5173`.

---

## Demo Credentials

### Manager

| Email | Password |
|---|---|
| manager@crystal.com | manager123 |

### Employees — all 20 use password `employee123`

| Name | Email |
|---|---|
| Jordan Smith | employee1@crystal.com |
| Alex Johnson | alex.johnson@crystal.com |
| Maria Garcia | maria.garcia@crystal.com |
| James Wilson | james.wilson@crystal.com |
| Priya Patel | priya.patel@crystal.com |
| Daniel Kim | daniel.kim@crystal.com |
| Sophie Turner | sophie.turner@crystal.com |
| Carlos Rivera | carlos.rivera@crystal.com |
| Aisha Mohammed | aisha.mohammed@crystal.com |
| Liam Chen | liam.chen@crystal.com |
| Emma Davis | emma.davis@crystal.com |
| Noah Brown | noah.brown@crystal.com |
| Olivia Miller | olivia.miller@crystal.com |
| William Taylor | william.taylor@crystal.com |
| Ava Anderson | ava.anderson@crystal.com |
| Ethan Thomas | ethan.thomas@crystal.com |
| Isabella Jackson | isabella.jackson@crystal.com |
| Mason White | mason.white@crystal.com |
| Charlotte Harris | charlotte.harris@crystal.com |
| Logan Martin | logan.martin@crystal.com |

---

## Deployment

### Backend (Vercel)

1. Push the `backend/` folder to GitHub.
2. Import the repo on Vercel, set root directory to `backend`.
3. Add all env variables from `.env.example` in Vercel's dashboard.
4. Deploy — `vercel.json` is already configured.

### Frontend (Vercel)

1. Push the `frontend/` folder to GitHub.
2. Import on Vercel, set root directory to `frontend`.
3. Add `VITE_API_BASE_URL=https://your-backend.vercel.app`.
4. Deploy.

---

## Project Structure

```
crystal-people-lite/
├── frontend/
│   ├── src/
│   │   ├── components/     # Navbar, ScoreCard, ReviewForm, ReviewTimeline, AIInsights
│   │   ├── pages/          # Login, ManagerDashboard, EmployeeDashboard
│   │   ├── context/        # AuthContext (JWT session)
│   │   └── services/       # api.js (Axios client)
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── api/
│   │   └── index.py        # Vercel entry point
│   ├── app/
│   │   ├── routes/         # auth, employees, reviews, dashboard
│   │   ├── services/       # ai_service.py (Groq — insights + comment assistant)
│   │   ├── main.py         # FastAPI app + dynamic CORS
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── schemas.py
│   │   └── auth.py         # bcrypt + JWT
│   ├── schema.sql
│   ├── vercel.json
│   ├── requirements.txt
│   └── .env.example
├── README.md
└── TECHNICAL_DOCUMENT.md
```
