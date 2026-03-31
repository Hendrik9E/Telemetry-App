/*
  # Create Telemetry Logging System

  1. New Tables
    - `telemetry_sessions`
      - `id` (uuid, primary key) - Unique session identifier
      - `drone_id` (text) - Identifier for the drone
      - `started_at` (timestamptz) - Session start time
      - `ended_at` (timestamptz) - Session end time
      - `created_at` (timestamptz) - Record creation timestamp
    
    - `telemetry_data`
      - `id` (uuid, primary key) - Unique record identifier
      - `session_id` (uuid, foreign key) - Links to telemetry_sessions
      - `timestamp` (timestamptz) - Time of telemetry reading
      - `altitude` (numeric) - Altitude in meters
      - `ground_speed` (numeric) - Ground speed in m/s
      - `air_speed` (numeric) - Air speed in m/s
      - `latitude` (numeric) - GPS latitude
      - `longitude` (numeric) - GPS longitude
      - `heading` (numeric) - Heading in degrees
      - `battery_voltage` (numeric) - Battery voltage
      - `battery_percent` (numeric) - Battery percentage
      - `flight_mode` (text) - Current flight mode
      - `armed` (boolean) - Armed status
      - `raw_data` (jsonb) - Complete MAVLink message data
      - `created_at` (timestamptz) - Record creation timestamp

  2. Security
    - Enable RLS on both tables
    - Add policies for public read access (dashboard viewing)
    - Add policies for service role write access
    
  3. Indexes
    - Index on session_id for fast queries
    - Index on timestamp for replay functionality
*/

CREATE TABLE IF NOT EXISTS telemetry_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  drone_id text NOT NULL,
  started_at timestamptz DEFAULT now(),
  ended_at timestamptz,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS telemetry_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES telemetry_sessions(id) ON DELETE CASCADE,
  timestamp timestamptz DEFAULT now(),
  altitude numeric,
  ground_speed numeric,
  air_speed numeric,
  latitude numeric,
  longitude numeric,
  heading numeric,
  battery_voltage numeric,
  battery_percent numeric,
  flight_mode text,
  armed boolean DEFAULT false,
  raw_data jsonb,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_telemetry_data_session_id ON telemetry_data(session_id);
CREATE INDEX IF NOT EXISTS idx_telemetry_data_timestamp ON telemetry_data(timestamp);
CREATE INDEX IF NOT EXISTS idx_telemetry_sessions_started_at ON telemetry_sessions(started_at);

-- Enable Row Level Security
ALTER TABLE telemetry_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE telemetry_data ENABLE ROW LEVEL SECURITY;

-- Policies for public read access (for dashboard viewing)
CREATE POLICY "Allow public read access to sessions"
  ON telemetry_sessions FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public read access to telemetry data"
  ON telemetry_data FOR SELECT
  TO anon, authenticated
  USING (true);

-- Policies for authenticated users to insert data
CREATE POLICY "Allow authenticated insert to sessions"
  ON telemetry_sessions FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated insert to telemetry data"
  ON telemetry_data FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Policies for authenticated users to update their sessions
CREATE POLICY "Allow authenticated update to sessions"
  ON telemetry_sessions FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);