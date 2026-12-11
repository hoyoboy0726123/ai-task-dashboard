-- ai-task-dashboard 的 D1 (SQLite) 資料表，對應原本 Neon Postgres 的結構
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  avatar TEXT,
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  status TEXT DEFAULT 'Pending',
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  image_url TEXT,
  description TEXT,
  scheduled_at TEXT,
  is_sent INTEGER DEFAULT 0,
  image_urls TEXT DEFAULT '[]',
  author_name TEXT DEFAULT 'Guest',
  author_avatar TEXT DEFAULT '👤',
  category_id INTEGER,
  likes TEXT DEFAULT '[]',
  last_activity_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id INTEGER,
  author_name TEXT,
  author_avatar TEXT DEFAULT '👤',
  content TEXT,
  parent_id INTEGER,
  image_urls TEXT DEFAULT '[]',
  created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  likes TEXT DEFAULT '[]'
);

CREATE INDEX IF NOT EXISTS idx_comments_task_id ON comments(task_id);
CREATE INDEX IF NOT EXISTS idx_tasks_scheduled ON tasks(is_sent, scheduled_at);

INSERT OR IGNORE INTO categories (name) VALUES ('作品發表區'), ('技術問題討論區');
