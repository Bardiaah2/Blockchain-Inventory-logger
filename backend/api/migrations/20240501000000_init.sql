-- Create machines table
CREATE TABLE IF NOT EXISTS machines (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    total_hours REAL NOT NULL DEFAULT 0,
    current_user TEXT,
    admin TEXT NOT NULL,
    created_at TEXT NOT NULL
);

-- Create certifications table
CREATE TABLE IF NOT EXISTS certifications (
    id TEXT PRIMARY KEY,
    user TEXT NOT NULL,
    machine_id TEXT NOT NULL,
    certified_at TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    FOREIGN KEY (machine_id) REFERENCES machines(id),
    UNIQUE(user, machine_id)
);

-- Create sessions table
CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user TEXT NOT NULL,
    machine_id TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    FOREIGN KEY (machine_id) REFERENCES machines(id)
);

-- Create indices for common queries
CREATE INDEX IF NOT EXISTS idx_machines_admin ON machines(admin);
CREATE INDEX IF NOT EXISTS idx_certifications_user ON certifications(user);
CREATE INDEX IF NOT EXISTS idx_certifications_machine ON certifications(machine_id);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user);
CREATE INDEX IF NOT EXISTS idx_sessions_machine ON sessions(machine_id);
CREATE INDEX IF NOT EXISTS idx_sessions_active ON sessions(is_active);
