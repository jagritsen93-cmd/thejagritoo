CREATE TABLE IF NOT EXISTS content_items (
  collection TEXT NOT NULL,
  id TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  data_json TEXT NOT NULL,
  PRIMARY KEY (collection, id)
);

CREATE INDEX IF NOT EXISTS idx_content_items_collection
ON content_items (collection, sort_order);

CREATE TABLE IF NOT EXISTS app_state (
  key TEXT PRIMARY KEY,
  data_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS recommendations (
  id TEXT PRIMARY KEY,
  data_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_recommendations_created
ON recommendations (created_at);
