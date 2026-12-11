-- 記錄從 Vercel Blob 搬到 R2 的圖片對照（舊網址 → 新網址）
CREATE TABLE IF NOT EXISTS image_migration (
  old_url TEXT PRIMARY KEY,
  new_url TEXT NOT NULL,
  migrated_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
