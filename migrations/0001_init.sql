-- Published invitations and their payment status.
CREATE TABLE IF NOT EXISTS invites (
  slug TEXT PRIMARY KEY,
  edit_key TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  title TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- pending | approved | rejected
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  approved_at INTEGER,
  note TEXT
);
CREATE INDEX IF NOT EXISTS invites_status ON invites (status, created_at);
