-- Sivakasi Marathon registration database schema.
-- Safe to run on a new database; all objects are created only when missing.

CREATE TABLE IF NOT EXISTS race_categories (
  category_id SERIAL PRIMARY KEY,
  category_name VARCHAR(100) NOT NULL UNIQUE,
  distance_km INTEGER NOT NULL CHECK (distance_km > 0),
  fee_paise INTEGER NOT NULL DEFAULT 0 CHECK (fee_paise >= 0),
  chest_prefix VARCHAR(10) NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS schools (
  school_id SERIAL PRIMARY KEY,
  school_name VARCHAR(200) NOT NULL,
  school_code VARCHAR(20) NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS participant_accounts (
  account_id SERIAL PRIMARY KEY,
  username VARCHAR(30) NOT NULL UNIQUE,
  email VARCHAR(200) NOT NULL UNIQUE,
  mobile VARCHAR(20) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admins (
  admin_id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(200),
  username VARCHAR(200) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(30) NOT NULL CHECK (role IN ('SUPER_ADMIN', 'ORGANISER')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS upload_batches (
  upload_id SERIAL PRIMARY KEY,
  school_id INTEGER NOT NULL REFERENCES schools(school_id),
  category_id INTEGER NOT NULL REFERENCES race_categories(category_id),
  file_name VARCHAR(255) NOT NULL,
  total_rows INTEGER NOT NULL DEFAULT 0,
  successful_rows INTEGER NOT NULL DEFAULT 0,
  failed_rows INTEGER NOT NULL DEFAULT 0,
  uploaded_by INTEGER NOT NULL REFERENCES admins(admin_id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS participants (
  participant_id SERIAL PRIMARY KEY,
  registration_id VARCHAR(30) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  age INTEGER NOT NULL CHECK (age > 0),
  gender VARCHAR(20) NOT NULL,
  mobile VARCHAR(20) NOT NULL,
  email VARCHAR(200),
  school_id INTEGER REFERENCES schools(school_id),
  category_id INTEGER NOT NULL REFERENCES race_categories(category_id),
  account_id INTEGER UNIQUE REFERENCES participant_accounts(account_id),
  upload_id INTEGER REFERENCES upload_batches(upload_id),
  chest_number VARCHAR(30),
  tshirt_size VARCHAR(10) NOT NULL,
  registration_source VARCHAR(20) NOT NULL CHECK (registration_source IN ('ONLINE', 'EXCEL')),
  registration_status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  payment_status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chest_number_counters (
  category_id INTEGER PRIMARY KEY REFERENCES race_categories(category_id),
  next_number INTEGER NOT NULL DEFAULT 1 CHECK (next_number > 0)
);

CREATE TABLE IF NOT EXISTS payments (
  payment_id SERIAL PRIMARY KEY,
  participant_id INTEGER NOT NULL REFERENCES participants(participant_id),
  razorpay_order_id VARCHAR(100) NOT NULL UNIQUE,
  amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
  currency VARCHAR(3) NOT NULL DEFAULT 'INR',
  payment_status VARCHAR(20) NOT NULL DEFAULT 'CREATED',
  razorpay_payment_id VARCHAR(100),
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  session_id SERIAL PRIMARY KEY,
  admin_id INTEGER NOT NULL REFERENCES admins(admin_id) ON DELETE CASCADE,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS participants_category_idx ON participants(category_id);
CREATE INDEX IF NOT EXISTS participants_status_idx ON participants(payment_status, registration_status);
CREATE INDEX IF NOT EXISTS participants_email_idx ON participants(email);
CREATE INDEX IF NOT EXISTS payments_participant_idx ON payments(participant_id, created_at DESC);

INSERT INTO race_categories (category_id, category_name, distance_km, fee_paise, chest_prefix)
VALUES
  (1, 'Men', 10, 5000, 'M'),
  (2, 'Women', 10, 5000, 'W'),
  (3, 'School Boys', 8, 0, 'SB'),
  (4, 'School Girls', 5, 0, 'SG')
ON CONFLICT (category_id) DO UPDATE SET
  category_name = EXCLUDED.category_name,
  distance_km = EXCLUDED.distance_km,
  fee_paise = EXCLUDED.fee_paise,
  chest_prefix = EXCLUDED.chest_prefix,
  is_active = TRUE;

INSERT INTO chest_number_counters (category_id, next_number)
SELECT category_id, 1
FROM race_categories
ON CONFLICT (category_id) DO NOTHING;

SELECT setval(
  pg_get_serial_sequence('race_categories', 'category_id'),
  GREATEST((SELECT MAX(category_id) FROM race_categories), 1),
  TRUE
);
