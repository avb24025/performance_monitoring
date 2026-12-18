# Crystal People Lite — Technical Document

---

## Application Architecture

```
Browser (React SPA)
        │  HTTP/JSON  (Axios + JWT Bearer)
        ▼
FastAPI Backend  (Python 3.12)
        │
        ├── Dynamic CORS middleware  ──  allows *.vercel.app + localhost
        │
        ├── JWT auth layer  ──  validates every request
        │
        ├── Route handlers  ──  /api/auth, /api/employees, /api/reviews, /api/dashboard
        │
        ├── Pydantic schemas  ──  input validation, score range checks
        │
        ├── Supabase SDK  ──  all DB reads/writes via service role key
        │
        └── Groq SDK  ──  two AI features (insights + comment assistant)
```

The frontend never talks to Supabase directly. All database credentials stay on the backend.

---

## Database Schema

### `employees`

| Column        | Type        | Notes                          |
|---------------|-------------|--------------------------------|
| id            | UUID PK     | gen_random_uuid()              |
| name          | VARCHAR     |                                |
| email         | VARCHAR     | UNIQUE                         |
| department    | VARCHAR     | Engineering / Product / …    |
| role          | VARCHAR     | always "employee"              |
| password_hash | TEXT        | bcrypt hash; set at seed time  |

### `performance_reviews`

| Column          | Type        | Notes                                    |
|-----------------|-------------|------------------------------------------|
| id              | UUID PK     |                                          |
| employee_id     | UUID FK     | → employees.id ON DELETE CASCADE         |
| review_month    | DATE        | stored as first day of month             |
| output_quality  | INTEGER     | CHECK 1–5                                |
| attendance      | INTEGER     | CHECK 1–5                                |
| teamwork        | INTEGER     | CHECK 1–5                                |
| overall_score   | DECIMAL     | computed in FastAPI before insert        |
| manager_comment | TEXT        | required; may be AI-improved before save |
| ai_insights     | JSONB       | nullable; generated at review creation   |
| created_at      | TIMESTAMPTZ | DEFAULT NOW()                            |

**Unique constraint:** `(employee_id, review_month)` — one review per employee per month.

---

## API Overview

| Method | Path                          | Auth Required | Description                              |
|--------|-------------------------------|---------------|------------------------------------------|
| POST   | /api/auth/login               | None          | Returns JWT token                        |
| GET    | /api/employees                | Manager       | List all employees                       |
| POST   | /api/reviews                  | Manager       | Submit review + generate AI insights     |
| POST   | /api/reviews/improve-comment  | Manager       | AI rewrites a rough comment              |
| GET    | /api/reviews                  | Any           | List reviews (employees see own only)    |
| GET    | /api/employees/me/reviews     | Employee      | Employee's own review history            |
| GET    | /api/dashboard/manager        | Manager       | Stats + employee list                    |
| GET    | /api/dashboard/employee       | Employee      | Personal dashboard data                  |

All protected routes require `Authorization: Bearer <token>`.

---

## Authentication

- **Manager** — credentials hardcoded in `auth.py` (email + plain password). No DB entry needed.
- **Employees** — credentials stored in the `employees` table. Password verified with `passlib` bcrypt. All 20 employees use `employee123` by default.
- **JWT** — issued on login, carries `role`, `name`, and `employee_id`. Expiry: 8 hours.
- **Role enforcement** — `require_manager` and `require_employee` FastAPI dependencies gate every route. Employees can only access their own `employee_id` data.

---

## AI Integration

Both AI features live in `backend/app/services/ai_service.py` and call the Groq API using the `allam-2-7b` model (free tier).

---

### Feature 1 — AI Performance Insights

**When:** Triggered automatically when a manager submits a review.  
**Stored:** Saved in the `ai_insights` JSONB column; generated once, never re-fetched.  
**Displayed:** Employee dashboard — collapsible "AI Performance Insights" panel on each review card.

#### How the prompt is built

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

The prompt instructs the model not to invent achievements, not to change scores, and to stay professional and constructive. If the response contains markdown code fences, they are stripped before JSON parsing.

#### Failure handling

If the Groq call fails for any reason (rate limit, timeout, invalid JSON), the review is still saved with `ai_insights = null`. The employee dashboard simply omits the insights panel for that review. No data is lost and the manager sees a clear message.

---

### Feature 2 — Smart Comment Assistant

**When:** On demand — the manager clicks "✨ Improve with AI" while writing a review.  
**Endpoint:** `POST /api/reviews/improve-comment`  
**Stored:** Not stored separately — the manager sees the improved text in the textarea and can edit it further before submitting.

#### Why this feature was added

Managers often write short, informal notes ("good work but quiet in meetings"). The Smart Comment Assistant rewrites these into professional, specific feedback in one click — saving time and improving the quality of feedback employees receive. It bridges the gap between what a manager observes and what they can articulate under time pressure.

#### How the prompt is built

```
Input to Groq:
  - Employee name
  - Current scores (all three dimensions)
  - Manager's raw comment

Output:
  Plain text — 2 to 4 professional sentences.
  No JSON, no labels, no extra explanation.
```

The prompt explicitly tells the model to keep the same sentiment as the original, reference scores naturally where relevant, and not invent facts.

#### Example

| Before (manager types) | After (AI rewrites) |
|---|---|
| "good work but talks too less in meetings" | "Jordan consistently delivers high-quality output and maintains strong attendance. While technical performance is commendable, increased participation in team discussions would further strengthen collaboration and overall team effectiveness." |

#### Failure handling

If the API call fails, a 503 is returned with a user-friendly message telling the manager to write the comment manually. The review form remains usable.

---

## Why AI Was Used This Way

The assignment asked whether AI adds genuine value versus decoration. Two distinct points of value were chosen:

1. **Insights at review time** — the employee gets structured, actionable feedback derived from their actual scores and manager's words, not generic advice. It makes the tool useful beyond being a scorecard.

2. **Comment assistant for managers** — the bottleneck in performance reviews is often the written feedback, not the scores. Helping managers produce better-written comments directly improves what employees receive, which is the whole point of the tool.

Both features are grounded in data the system already has. Neither invents information.

---

## CORS Strategy

Rather than hardcoding individual Vercel preview URLs (which change on every deployment), the backend uses a custom `DynamicCORSMiddleware` that checks the request `Origin` header at runtime:

- Allows `http://localhost:5173` and `http://127.0.0.1:5173` for local development
- Allows any origin ending in `.vercel.app` — covers production, preview, and branch deployments automatically
- Allows any additional origins set via the `ALLOWED_ORIGINS` environment variable (comma-separated)

---

## What Would Be Improved with More Time

1. **Trend charts** — a simple line chart of overall score over time would make the employee timeline more scannable. Recharts would add this with minimal code.

2. **AI regeneration** — allow an employee or manager to regenerate insights for a review where the original generation failed.

3. **Manager review history per employee** — a read-only history pane on the manager dashboard so managers can see what they wrote in prior months without switching to the employee view.

4. **Pagination** — the employee list and review history are unbounded; with more than 20 employees or many months of data, both would need pagination or virtual scrolling.

5. **Per-employee password management** — currently all employees share the same default password. A proper setup would let each employee set their own password or use a magic link.

6. **Email notifications** — notify employees when a new review is submitted so they know to check their dashboard.
