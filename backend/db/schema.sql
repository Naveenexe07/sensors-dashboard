-- Enable TimescaleDB extension
CREATE EXTENSION IF NOT EXISTS timescaledb;

-- Zones Table
CREATE TABLE IF NOT EXISTS zones (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT
);

-- Sensors (Asset Metadata)
CREATE TABLE IF NOT EXISTS sensors (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    zone VARCHAR(50) NOT NULL,
    nominal_min DOUBLE PRECISION NOT NULL,
    nominal_max DOUBLE PRECISION NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sensor States (Current materialized state for quick dashboard lookups)
CREATE TABLE IF NOT EXISTS sensor_states (
    sensor_id VARCHAR(50) PRIMARY KEY REFERENCES sensors(id) ON DELETE CASCADE,
    current_value DOUBLE PRECISION NOT NULL,
    status VARCHAR(50) NOT NULL, -- 'normal', 'warning', 'critical', 'failed'
    reconstruction_error DOUBLE PRECISION DEFAULT 0.0,
    failure_type VARCHAR(50),
    failed_at TIMESTAMPTZ,
    last_updated TIMESTAMPTZ DEFAULT NOW()
);

-- Sensor Readings (High Frequency Telemetry)
CREATE TABLE IF NOT EXISTS sensor_readings (
    time TIMESTAMPTZ NOT NULL,
    sensor_id VARCHAR(50) NOT NULL REFERENCES sensors(id) ON DELETE CASCADE,
    value DOUBLE PRECISION NOT NULL
);

-- Transform sensor_readings into a Hypertable
SELECT create_hypertable('sensor_readings', 'time', if_not_exists => TRUE);

-- Create an index to quickly filter readings by sensor_id and time
CREATE INDEX IF NOT EXISTS ix_sensor_readings_sensor_time ON sensor_readings (sensor_id, time DESC);

-- Anomaly Alerts
CREATE TABLE IF NOT EXISTS anomaly_alerts (
    id VARCHAR(100) PRIMARY KEY,
    timestamp TIMESTAMPTZ NOT NULL,
    severity VARCHAR(50) NOT NULL, -- 'low', 'medium', 'high', 'critical'
    sensor_id VARCHAR(50) NOT NULL REFERENCES sensors(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    reconstruction_error DOUBLE PRECISION NOT NULL,
    type VARCHAR(50) NOT NULL -- 'sensor_failure', 'cyber_physical', 'drift'
);

-- Index for searching alerts by time
CREATE INDEX IF NOT EXISTS ix_anomaly_alerts_time ON anomaly_alerts (timestamp DESC);
CREATE INDEX IF NOT EXISTS ix_anomaly_alerts_sensor ON anomaly_alerts (sensor_id);
