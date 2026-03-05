-- Add LivelinessFailure (unique numbers) seed data to existing database.
-- Events use current-month dates so they appear for MTD/INTRADAY filters.
-- Run from backend folder: sqlite3 insights.db < add_liveliness_seed.sql

-- Use March 2026 dates so events appear when MTD = current month
INSERT OR IGNORE INTO customers (id, name, email, created_at) VALUES
('lead_1010', 'Priya Agarwal', 'priya@example.com', '2026-03-05T11:00:00Z'),
('lead_1011', 'Karan Bhat', 'karan@example.com', '2026-03-06T09:30:00Z');

-- If events already exist (from previous run), update their dates to current month
UPDATE events SET created_at = '2026-03-05T11:28:00Z'
  WHERE customer_id = 'lead_1010' AND stage = 'SELFIE' AND substage = 'LivelinessFailure (unique numbers)';
UPDATE events SET created_at = '2026-03-06T09:58:00Z'
  WHERE customer_id = 'lead_1011' AND stage = 'SELFIE' AND substage = 'LivelinessFailure (unique numbers)';

-- Update other events for these leads so the funnel makes sense
UPDATE events SET created_at = '2026-03-05T11:00:00Z' WHERE customer_id = 'lead_1010' AND stage = 'APPLICATION_LOADED';
UPDATE events SET created_at = '2026-03-05T11:02:00Z' WHERE customer_id = 'lead_1010' AND stage = 'LANDING_PAGE_VIEW';
UPDATE events SET created_at = '2026-03-05T11:08:00Z' WHERE customer_id = 'lead_1010' AND stage = 'BASIC_DETAILS_CAPTURED';
UPDATE events SET created_at = '2026-03-05T11:12:00Z' WHERE customer_id = 'lead_1010' AND stage = 'BUREAU';
UPDATE events SET created_at = '2026-03-05T11:16:00Z' WHERE customer_id = 'lead_1010' AND stage = 'BRE' AND substage = 'REQUESTED';
UPDATE events SET created_at = '2026-03-05T11:20:00Z' WHERE customer_id = 'lead_1010' AND stage = 'BRE' AND substage = 'COMPLETED';
UPDATE events SET created_at = '2026-03-06T09:30:00Z' WHERE customer_id = 'lead_1011' AND stage = 'APPLICATION_LOADED';
UPDATE events SET created_at = '2026-03-06T09:32:00Z' WHERE customer_id = 'lead_1011' AND stage = 'LANDING_PAGE_VIEW';
UPDATE events SET created_at = '2026-03-06T09:38:00Z' WHERE customer_id = 'lead_1011' AND stage = 'BASIC_DETAILS_CAPTURED';
UPDATE events SET created_at = '2026-03-06T09:42:00Z' WHERE customer_id = 'lead_1011' AND stage = 'BUREAU';
UPDATE events SET created_at = '2026-03-06T09:46:00Z' WHERE customer_id = 'lead_1011' AND stage = 'BRE' AND substage = 'REQUESTED';
UPDATE events SET created_at = '2026-03-06T09:50:00Z' WHERE customer_id = 'lead_1011' AND stage = 'BRE' AND substage = 'COMPLETED';

-- For first-time run: insert events (skip if lead_1010 events already exist)
INSERT INTO events (customer_id, domain, stage, substage, amount, status, created_at)
SELECT 'lead_1010', 'onboarding', 'APPLICATION_LOADED', 'default', 0, 'started', '2026-03-05T11:00:00Z'
UNION ALL SELECT 'lead_1010', 'onboarding', 'LANDING_PAGE_VIEW', 'default', 0, 'viewed', '2026-03-05T11:02:00Z'
UNION ALL SELECT 'lead_1010', 'onboarding', 'BASIC_DETAILS_CAPTURED', 'default', 0, 'completed', '2026-03-05T11:08:00Z'
UNION ALL SELECT 'lead_1010', 'onboarding', 'BUREAU', 'IN_PROGRESS', 0, 'in_progress', '2026-03-05T11:12:00Z'
UNION ALL SELECT 'lead_1010', 'onboarding', 'BRE', 'REQUESTED', 0, 'requested', '2026-03-05T11:16:00Z'
UNION ALL SELECT 'lead_1010', 'onboarding', 'BRE', 'COMPLETED', 0, 'completed', '2026-03-05T11:20:00Z'
UNION ALL SELECT 'lead_1010', 'onboarding', 'SELFIE', 'LivelinessFailure (unique numbers)', 0, 'failed', '2026-03-05T11:28:00Z'
UNION ALL SELECT 'lead_1011', 'onboarding', 'APPLICATION_LOADED', 'default', 0, 'started', '2026-03-06T09:30:00Z'
UNION ALL SELECT 'lead_1011', 'onboarding', 'LANDING_PAGE_VIEW', 'default', 0, 'viewed', '2026-03-06T09:32:00Z'
UNION ALL SELECT 'lead_1011', 'onboarding', 'BASIC_DETAILS_CAPTURED', 'default', 0, 'completed', '2026-03-06T09:38:00Z'
UNION ALL SELECT 'lead_1011', 'onboarding', 'BUREAU', 'IN_PROGRESS', 0, 'in_progress', '2026-03-06T09:42:00Z'
UNION ALL SELECT 'lead_1011', 'onboarding', 'BRE', 'REQUESTED', 0, 'requested', '2026-03-06T09:46:00Z'
UNION ALL SELECT 'lead_1011', 'onboarding', 'BRE', 'COMPLETED', 0, 'completed', '2026-03-06T09:50:00Z'
UNION ALL SELECT 'lead_1011', 'onboarding', 'SELFIE', 'LivelinessFailure (unique numbers)', 0, 'failed', '2026-03-06T09:58:00Z'
WHERE NOT EXISTS (SELECT 1 FROM events WHERE customer_id='lead_1010' AND stage='SELFIE' AND substage='LivelinessFailure (unique numbers)' LIMIT 1);
