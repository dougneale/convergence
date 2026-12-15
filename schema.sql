-- Optional Cloudflare D1 schema for logging Convergence turns.
-- Bind a D1 database as `DB` in Cloudflare Pages (Settings -> Bindings)
-- and apply with: wrangler d1 execute <db-name> --remote --file=schema.sql

CREATE TABLE IF NOT EXISTS turns (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  word1 TEXT NOT NULL,
  word2 TEXT NOT NULL,
  top_word TEXT,
  result_count INTEGER NOT NULL DEFAULT 0,
  country TEXT
);

CREATE INDEX IF NOT EXISTS idx_turns_created_at ON turns (created_at);
