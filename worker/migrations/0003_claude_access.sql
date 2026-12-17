-- Independent of registration invitations and roles. Grants have no expiry.
CREATE TABLE claude_accounts (
 user_id TEXT PRIMARY KEY NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 granted_at INTEGER NOT NULL
);
CREATE TABLE claude_guests (
 token_hash BLOB PRIMARY KEY NOT NULL,
 id TEXT NOT NULL UNIQUE,
 granted_at INTEGER NOT NULL
);
CREATE TABLE claude_attempts (
 bucket TEXT PRIMARY KEY NOT NULL,
 started INTEGER NOT NULL,
 attempts INTEGER NOT NULL
);
CREATE INDEX claude_attempts_age ON claude_attempts(started);
