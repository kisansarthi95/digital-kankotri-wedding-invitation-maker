-- Guests' replies ("અમે આવીશું") to a shared invitation.
CREATE TABLE IF NOT EXISTS rsvps (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  attending INTEGER NOT NULL DEFAULT 1, -- 1 = coming, 0 = cannot come
  guests INTEGER NOT NULL DEFAULT 1,
  message TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS rsvps_slug ON rsvps (slug, created_at);
