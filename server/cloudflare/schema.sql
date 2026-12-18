-- CAI Workspace research data (Cloudflare D1). Run once in the D1 console.
CREATE TABLE IF NOT EXISTS sessions (
  episode_id     TEXT PRIMARY KEY,   -- one row per kept episode; checkpoints overwrite it
  code           TEXT NOT NULL,      -- participant code (random, no personal data)
  browser_id     TEXT,
  app_version    TEXT,
  received_at    TEXT,
  started_at     TEXT,
  active_minutes REAL,
  payload        TEXT NOT NULL       -- the full JSON record as sent by the page
);
CREATE INDEX IF NOT EXISTS sessions_code ON sessions(code);
CREATE TABLE IF NOT EXISTS withdrawals (code TEXT PRIMARY KEY, at TEXT);
CREATE TABLE IF NOT EXISTS writes (code TEXT, at INTEGER);   -- for rate limiting only, pruned after 1 day
CREATE INDEX IF NOT EXISTS writes_code_at ON writes(code, at);
