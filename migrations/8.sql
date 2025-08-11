
CREATE TABLE comprehensive_database (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  table_name TEXT NOT NULL,
  data_schema TEXT NOT NULL,
  security_level TEXT DEFAULT 'medium',
  encryption_enabled BOOLEAN DEFAULT true,
  backup_frequency TEXT DEFAULT 'daily',
  access_control TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE database_backups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  backup_name TEXT NOT NULL,
  backup_size INTEGER,
  backup_status TEXT DEFAULT 'pending',
  backup_path TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE database_security_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_type TEXT NOT NULL,
  user_id TEXT,
  table_affected TEXT,
  severity TEXT DEFAULT 'low',
  description TEXT,
  ip_address TEXT,
  resolved BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
