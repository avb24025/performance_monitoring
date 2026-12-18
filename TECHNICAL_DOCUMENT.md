# Crystal People Lite — Technical Document

---

## Application Architecture

```
Browser (React SPA)
        │  HTTP/JSON  (Axios + JWT Bearer)
        ▼
FastAPI Backend  (Python 3.12)
        │
        ├── JWT auth layer  ──  validates every request
        │
        ├── Route handlers  ──  /api/auth, /api/employees, /api/reviews, /api/dashboard
        │
        ├── Pydantic schemas  ──  input validation, score range checks
        │
        ├── Supabase SDK  ──  all DB reads/writes via service role key
        │
        └── Groq SDK  ──  AI insight generation on review submit
```

The frontend never talks to Supabase directly. All database credentials stay on the backend.

---

## Database Schema

### `employees`

| Column     | Type        | Notes                       |
|------------|-------------|-----------------------------|
| id         | UUID PK     | gen_random_uuid()           |
| name       | VARCHAR     |                             |
| email      | VARCHAR     | UNIQUE                      |
| department | VARCHAR     | Engineering / Product / … |
| role       | VARCHAR     | always "employee"           |

### `performance_reviews`

| Column          | Type        | Notes                                |
|-----------------|-------------|--------------------------------------|
| id              | UUID PK     |                                      |
| employee_id     | UUID FK     | → employees.id ON DELETE CASCADE     |
| review_month    | DATE        | stored as first day of month         |
| output_quality  | INTEGER     | CHECK 1–5                            |
| attendance      | INTEGER     | CHECK 1–5                            |
| teamwork        | INTEGER     | CHECK 1–5                            |
| overall_score   | DECIMAL     | computed in FastAPI, not a DB column |
| manager_comment | TEXT        | required                             |
| ai_insights     | JSONB       | nullable; set at review creation     |
| created_at      | TIMESTAMPTZ | DEFAULT NOW()                        |

**Unique constraint:** `(employee_id, review_month)` — one review per employee per month.

---

## API Overview

| Method | Path                        | Auth Required | Description                        |
|--------|-----------------------------|---------------|------------------------------------|
| POST   | /api/auth/login             | None          | Returns JWT token                  |
| GET    | /api/employees              | Manager       | List all employees                 |
| POST   | /api/reviews                | Manager       | Submit review + trigger AI         |
| GET    | /api/reviews                | Any           | List reviews (employees see own)   |
| GET    | /api/employees/me/reviews   | Employee      | Employee's own review history      |
| GET    | /api/dashboard/manager      | Manager       | Stats + employee list              |
| GET    | /api/dashboard/employee     | Employee      | Personal dashboard data            |

All protected routes require `Authorization: Bearer <token>`.

---

## AI Integration Approach

**Where:** `backend/app/services/ai_service.py`  
**When:** Triggered once, synchronously, when a manager submits a review  
**Model:** Groq `llama3-8b-8192` (free tier)

### Why AI was added here

The most useful AI intervention for a performance tool is converting raw numeric scores into readable, actionable guidance. A manager enters scores and a brief comment; the employee gets a structured summary, specific strengths, areas to improve, and a concrete action plan — things that would take a manager several minutes to write and a junior HR analyst to format.

Generating insights at review-creation time (rather than on-demand) means the response is fast for the employee and the LLM cost is paid once per review, not on every dashboard load.

### How the prompt is built

```
Input to Groq:
  - Employee name
  - Current scores (output_quality, attendance, teamwork, overall)
  - Manager comment (verbatim)
  - Up to 3 previous reviews (month + overall score) for trend detection

Output required (strict JSON):
  {
    "summary":           "...",
    "strengths":         ["...", "..."],
    "improvement_areas": ["...", "..."],
    "action_plan":       ["...", "...", "..."]
  }
```

The prompt instructs the model not to invent achievements, not to change scores, and to stay professional and constructive.

### Failure handling

If the Groq API call fails (rate limit, timeout, invalid JSON), the review is still saved with `ai_insights = null`. The employee dashboard shows the review without the insights panel, and the manager sees a message that AI insights are temporarily unavailable. No data is lost.

---

## What Would Be Improved with More Time

1. **Trend charts** — a simple line chart of overall score over time would make the employee timeline much more scannable. Recharts would add this with minimal code.

2. **AI regeneration** — allow an employee or manager to trigger a fresh insight generation for older reviews that were saved before AI was enabled, or when the original generation failed.

3. **Manager review history per employee** — the manager dashboard currently shows only the form; a read-only history pane would let managers track what they wrote in prior months without needing the employee dashboard.

4. **Pagination** — the employee list and review history are unbounded; with more than 20 employees or many months of data, both would need pagination or virtual scrolling.

5. **Deployment pipeline** — containerizing the backend with Docker and deploying to a service like Railway or Render, with Vercel for the frontend, would complete the production story. The current setup requires manual environment variable configuration.

6. **Email notifications** — notify employees when a new review is submitted so they know to check their dashboard.
