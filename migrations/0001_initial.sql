CREATE TABLE roasts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  port INTEGER NOT NULL,
  page_title TEXT,
  framework TEXT,
  roast_text TEXT NOT NULL,
  screenshot_url TEXT,
  submitted_at TEXT NOT NULL DEFAULT (datetime('now')),
  likes INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX idx_roasts_submitted_at ON roasts(id DESC);
