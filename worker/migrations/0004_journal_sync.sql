-- Never rewrite a journal or account during migration.
CREATE TABLE journal_snapshots (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 revision INTEGER NOT NULL CHECK (revision > 0),
 upload TEXT NOT NULL UNIQUE,
 created INTEGER NOT NULL,
 size INTEGER NOT NULL CHECK (size > 0),
 PRIMARY KEY (user_id, revision)
);
CREATE TABLE journal_parts (
 upload TEXT NOT NULL REFERENCES journal_snapshots(upload) ON DELETE CASCADE,
 part INTEGER NOT NULL,
 payload TEXT NOT NULL,
 PRIMARY KEY (upload, part)
);
