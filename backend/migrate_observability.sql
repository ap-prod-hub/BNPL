-- Add observability tables (run before seed_observability.sql)
-- sqlite3 insights.db < migrate_observability.sql

CREATE TABLE IF NOT EXISTS stage_apis (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  stage TEXT NOT NULL,
  substage TEXT NOT NULL,
  api_name TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS api_observability (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  stage TEXT NOT NULL,
  substage TEXT NOT NULL,
  api_name TEXT NOT NULL,
  window_type TEXT NOT NULL,
  p99_ms REAL,
  p95_ms REAL,
  avg_response_ms REAL,
  avg_screen_time_ms REAL,
  sample_count INTEGER NOT NULL DEFAULT 0,
  UNIQUE(stage, substage, api_name, window_type)
);
