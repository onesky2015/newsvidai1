
CREATE TABLE projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  news_url TEXT,
  news_topic TEXT,
  status TEXT DEFAULT 'created',
  summary TEXT,
  script TEXT,
  video_url TEXT,
  thumbnail_url TEXT,
  duration INTEGER,
  sentiment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
