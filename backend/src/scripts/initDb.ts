import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY!;

if (!serviceKey) {
  console.error('Error: Need SUPABASE_SERVICE_ROLE_KEY in .env');
  process.exit(1);
}

const SQL = `
-- Enable UUID extension (if needed)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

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
`;

async function createTables() {
  console.log('Creating tables in Supabase...\n');

  try {
    // Use Supabase's pgweb SQL endpoint or management API
    // For now, we'll use the REST API's RPC to execute SQL
    const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': serviceKey,
        'Authorization': `Bearer ${serviceKey}`,
        'Prefer': 'params=single-object'
      },
      body: JSON.stringify({ query: SQL })
    });

    if (response.ok) {
      console.log('✓ Tables created successfully!');

      // Create default admin user
      const bcrypt = await import('bcrypt');
      const hashedPassword = await bcrypt.hash('admin123', 12);

      const insertResponse = await fetch(`${supabaseUrl}/rest/v1/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': serviceKey,
          'Authorization': `Bearer ${serviceKey}`,
          'Prefer': 'resolution=merge-duplicates'
        },
        body: JSON.stringify({
          username: 'admin',
          password_hash: hashedPassword,
          role: 'admin'
        })
      });

      if (insertResponse.ok || insertResponse.status === 201) {
        console.log('✓ Default admin user created (admin/admin123)');
      }
    } else {
      const error = await response.text();
      console.log('Could not create tables via API:', error);
      console.log('\nPlease run the following SQL in Supabase Dashboard → SQL Editor:\n');
      console.log(SQL + '\n\n-- Also create admin user:');
      console.log("-- Password is 'admin123' (hashed with bcrypt)");
    }
  } catch (error) {
    console.log('Error:', error);
    console.log('\nPlease run the following SQL in Supabase Dashboard → SQL Editor:\n');
    console.log(SQL);
  }
}

createTables();