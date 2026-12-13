-- Upgrade both empty databases and installations that already counted history in sync_bytes.
DROP TRIGGER history_insert;
DROP TRIGGER history_delete;
ALTER TABLE users ADD COLUMN history_bytes INTEGER NOT NULL DEFAULT 0;
CREATE INDEX history_user_age ON history(user_id, saved_at);
UPDATE users SET
  sync_bytes = COALESCE((SELECT SUM(size) FROM docs WHERE user_id=users.id), 0),
  history_bytes = COALESCE((SELECT SUM(size) FROM history WHERE user_id=users.id), 0);

CREATE TRIGGER history_delete AFTER DELETE ON history BEGIN
  UPDATE users SET history_bytes=history_bytes-OLD.size, history_rev=history_rev+1
  WHERE id=OLD.user_id;
END;

-- Only an insertion or quota change can start eviction. Decrements during the
-- same DELETE must not start another pass when recursive triggers are enabled.
CREATE TRIGGER history_budget AFTER UPDATE OF history_bytes, quota_bytes ON users
WHEN NEW.history_bytes>NEW.quota_bytes AND NEW.history_bytes>=OLD.history_bytes
BEGIN
  DELETE FROM history WHERE user_id=NEW.id AND rowid IN (
    SELECT rid FROM (
      SELECT rowid AS rid, SUM(size) OVER (
        ORDER BY saved_at, rowid ROWS UNBOUNDED PRECEDING
      ) - size AS bytes_before
      FROM history WHERE user_id=NEW.id
    ) WHERE bytes_before < NEW.history_bytes-NEW.quota_bytes
  );
END;

-- Apply the same retention rules to any data retained by 0004.
DELETE FROM history WHERE rowid IN (
  SELECT rid FROM (
    SELECT rowid AS rid, saved_at, ROW_NUMBER() OVER (
      PARTITION BY user_id,k ORDER BY saved_at DESC,rowid DESC
    ) AS position FROM history
  ) WHERE position>20 OR (position>10 AND saved_at < unixepoch()*1000-2592000000)
);
UPDATE users SET history_bytes=history_bytes WHERE history_bytes>quota_bytes;

CREATE TRIGGER history_insert AFTER INSERT ON history BEGIN
  DELETE FROM history WHERE user_id=NEW.user_id AND k=NEW.k AND rowid IN (
    SELECT rid FROM (
      SELECT rowid AS rid, saved_at, ROW_NUMBER() OVER (
        ORDER BY saved_at DESC,rowid DESC
      ) AS position FROM history WHERE user_id=NEW.user_id AND k=NEW.k
    ) WHERE position>20 OR (position>10 AND saved_at < NEW.saved_at-2592000000)
  );
  UPDATE users SET history_bytes=history_bytes+NEW.size, history_rev=history_rev+1
  WHERE id=NEW.user_id;
END;
