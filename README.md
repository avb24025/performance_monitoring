# Crystal People Lite

A simple internal tool for managing monthly performance check-ins for a team of 20 employees.

Built for the Crystal Group hiring assignment.

---

## Features

- **Manager login** — view all team members, submit monthly performance reviews
- **Employee login** — view personal score history, manager feedback, and AI-generated insights
- **Three score dimensions** — Output Quality, Attendance, Teamwork (1–5 each)
- **AI-powered insights** — Groq LLM generates a performance summary, strengths, improvement areas, and an action plan after each review
- **Supabase backend** — all data persisted in PostgreSQL via the Supabase service role key

---

## Technology Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 18, Vite, Tailwind CSS, Axios |
| Backend  | Python FastAPI, Pydantic v2         |
| Database | Supabase (PostgreSQL)               |
| AI       | Groq API (llama3-8b-8192)           |
| Auth     | JWT (python-jose)                   |

---

## Database Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase dashboard.
3. Paste and run the contents of `backend/schema.sql`.  
   This creates the `employees` and `performance_reviews` tables and inserts 20 sample employees.
4. Copy your project URL and service role key from **Project Settings → API**.

---

## Environment Variables

### Backend — `backend/.env`

```
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
JWT_SECRET_KEY=any-long-random-string
GROQ_API_KEY=your-groq-api-key
GROQ_MODEL=llama3-8b-8192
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
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`.  
Interactive docs: `http://localhost:8000/docs`

---

## Running the Frontend

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## Demo Credentials

| Role     | Email                    | Password     |
|----------|--------------------------|--------------|
| Manager  | manager@crystal.com      | manager123   |
| Employee | employee1@crystal.com    | employee123  |

The employee account maps to **Jordan Smith** in the database.

---

## Project Structure

```
crystal-people-lite/
├── frontend/
│   ├── src/
│   │   ├── components/     # Navbar, ScoreCard, ReviewForm, ReviewTimeline, AIInsights
│   │   ├── pages/          # Login, ManagerDashboard, EmployeeDashboard
│   │   ├── context/        # AuthContext (JWT session)
│   │   ├── services/       # api.js (Axios client)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   └── package.json
├── backend/
│   ├── app/
│   │   ├── routes/         # auth, employees, reviews, dashboard
│   │   ├── services/       # ai_service (Groq integration)
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── schemas.py
│   │   └── auth.py
│   ├── schema.sql
│   ├── requirements.txt
│   └── .env
├── README.md
└── TECHNICAL_DOCUMENT.md
```
