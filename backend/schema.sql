-- =============================================================
-- Crystal People Lite — Supabase Schema
-- Run this in the Supabase SQL editor
-- =============================================================

-- ── employees ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS employees (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        VARCHAR(120)  NOT NULL,
    email       VARCHAR(200)  NOT NULL UNIQUE,
    department  VARCHAR(100)  NOT NULL,
    role        VARCHAR(50)   NOT NULL DEFAULT 'employee'
);

-- ── performance_reviews ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS performance_reviews (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id      UUID          NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    review_month     DATE          NOT NULL,
    output_quality   INTEGER       NOT NULL CHECK (output_quality  BETWEEN 1 AND 5),
    attendance       INTEGER       NOT NULL CHECK (attendance      BETWEEN 1 AND 5),
    teamwork         INTEGER       NOT NULL CHECK (teamwork        BETWEEN 1 AND 5),
    overall_score    DECIMAL(4,2)  NOT NULL,
    manager_comment  TEXT          NOT NULL,
    ai_insights      JSONB,
    created_at       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_employee_month UNIQUE (employee_id, review_month)
);

CREATE INDEX IF NOT EXISTS idx_reviews_employee ON performance_reviews(employee_id);
CREATE INDEX IF NOT EXISTS idx_reviews_month    ON performance_reviews(review_month);

-- =============================================================
-- Seed — 20 sample employees
-- employee1@crystal.com is the demo employee login account
-- =============================================================
INSERT INTO employees (name, email, department, role) VALUES
  ('Jordan Smith',    'employee1@crystal.com',  'Engineering',   'employee'),
  ('Alex Johnson',    'alex.johnson@crystal.com',   'Engineering',   'employee'),
  ('Maria Garcia',    'maria.garcia@crystal.com',   'Product',       'employee'),
  ('James Wilson',    'james.wilson@crystal.com',   'Sales',         'employee'),
  ('Priya Patel',     'priya.patel@crystal.com',    'Engineering',   'employee'),
  ('Daniel Kim',      'daniel.kim@crystal.com',     'Operations',    'employee'),
  ('Sophie Turner',   'sophie.turner@crystal.com',  'Marketing',     'employee'),
  ('Carlos Rivera',   'carlos.rivera@crystal.com',  'Engineering',   'employee'),
  ('Aisha Mohammed',  'aisha.mohammed@crystal.com', 'HR',            'employee'),
  ('Liam Chen',       'liam.chen@crystal.com',      'Engineering',   'employee'),
  ('Emma Davis',      'emma.davis@crystal.com',     'Product',       'employee'),
  ('Noah Brown',      'noah.brown@crystal.com',     'Sales',         'employee'),
  ('Olivia Miller',   'olivia.miller@crystal.com',  'Marketing',     'employee'),
  ('William Taylor',  'william.taylor@crystal.com', 'Operations',    'employee'),
  ('Ava Anderson',    'ava.anderson@crystal.com',   'HR',            'employee'),
  ('Ethan Thomas',    'ethan.thomas@crystal.com',   'Engineering',   'employee'),
  ('Isabella Jackson','isabella.jackson@crystal.com','Product',      'employee'),
  ('Mason White',     'mason.white@crystal.com',    'Sales',         'employee'),
  ('Charlotte Harris','charlotte.harris@crystal.com','Marketing',    'employee'),
  ('Logan Martin',    'logan.martin@crystal.com',   'Operations',    'employee')
ON CONFLICT (email) DO NOTHING;
