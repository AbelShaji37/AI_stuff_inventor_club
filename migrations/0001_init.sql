-- Initial D1 schema for Meridian News

CREATE TABLE IF NOT EXISTS stories (
  id TEXT PRIMARY KEY,
  issue_no INTEGER NOT NULL,
  title TEXT NOT NULL,
  date TEXT NOT NULL,
  desk TEXT NOT NULL,
  reporter TEXT NOT NULL,
  topic TEXT NOT NULL,
  read_time TEXT NOT NULL,
  summary TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  is_trending INTEGER NOT NULL DEFAULT 0,
  is_top_pick INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_stories_topic ON stories(topic);
CREATE INDEX IF NOT EXISTS idx_stories_desk ON stories(desk);
CREATE INDEX IF NOT EXISTS idx_stories_sort ON stories(sort_order);

CREATE TABLE IF NOT EXISTS desks (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  stories_count INTEGER NOT NULL,
  followers_count TEXT NOT NULL,
  followers_numeric INTEGER NOT NULL DEFAULT 0,
  palette_start TEXT NOT NULL,
  palette_end TEXT NOT NULL,
  initials TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS newsroom_facts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fact TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS news_tips (
  id TEXT PRIMARY KEY,
  topic TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL
);
