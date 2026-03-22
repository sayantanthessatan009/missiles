-- Run this in Supabase Dashboard → SQL Editor

-- Users table
DROP TABLE IF EXISTS users CASCADE;
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'viewer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Intelligence reports table
DROP TABLE IF EXISTS intelligence_reports CASCADE;
CREATE TABLE intelligence_reports (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(50),
  threat_level VARCHAR(20),
  description TEXT,
  source VARCHAR(100),
  location_lat NUMERIC(10, 8),
  location_lng NUMERIC(11, 8),
  region VARCHAR(100),
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Assets table
DROP TABLE IF EXISTS assets CASCADE;
CREATE TABLE assets (
  id SERIAL PRIMARY KEY,
  asset_id VARCHAR(50) UNIQUE NOT NULL,
  asset_type VARCHAR(50),
  name VARCHAR(100),
  lat NUMERIC(10, 8),
  lng NUMERIC(11, 8),
  status VARCHAR(20),
  speed NUMERIC(6, 2),
  heading NUMERIC(5, 2),
  last_update TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Alerts table
DROP TABLE IF EXISTS alerts CASCADE;
CREATE TABLE alerts (
  id SERIAL PRIMARY KEY,
  alert_type VARCHAR(50),
  severity VARCHAR(20),
  message TEXT,
  acknowledged BOOLEAN DEFAULT FALSE,
  acknowledged_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create default admin user (password: admin123)
INSERT INTO users (username, password_hash, role)
VALUES ('admin', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5aNjq2e6f7zLe', 'admin')
ON CONFLICT (username) DO NOTHING;

SELECT 'Database initialized!' as result;