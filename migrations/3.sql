
CREATE TABLE video_tasks (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  project_id INTEGER,
  status TEXT DEFAULT 'pending',
  progress INTEGER DEFAULT 0,
  message TEXT,
  video_url TEXT,
  thumbnail_url TEXT,
  title TEXT,
  summary TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
