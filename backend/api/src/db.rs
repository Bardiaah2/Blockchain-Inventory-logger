use rusqlite::{Connection, OptionalExtension, Result as SqliteResult};
use crate::models::*;
use crate::errors::ApiErrorKind;
use uuid::Uuid;
use chrono::Utc;

pub struct Database;

impl Database {
    pub fn init_schema(conn: &Connection) -> SqliteResult<()> {
        conn.execute_batch(
            "CREATE TABLE IF NOT EXISTS machines (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                total_hours REAL NOT NULL DEFAULT 0,
                current_user TEXT,
                admin TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS certifications (
                id TEXT PRIMARY KEY,
                user TEXT NOT NULL,
                machine_id TEXT NOT NULL,
                certified_at TEXT NOT NULL,
                is_active BOOLEAN NOT NULL DEFAULT TRUE,
                FOREIGN KEY (machine_id) REFERENCES machines(id),
                UNIQUE(user, machine_id)
            );

            CREATE TABLE IF NOT EXISTS sessions (
                id TEXT PRIMARY KEY,
                user TEXT NOT NULL,
                machine_id TEXT NOT NULL,
                start_time TEXT NOT NULL,
                end_time TEXT,
                is_active BOOLEAN NOT NULL DEFAULT TRUE,
                FOREIGN KEY (machine_id) REFERENCES machines(id)
            );

            CREATE INDEX IF NOT EXISTS idx_machines_admin ON machines(admin);
            CREATE INDEX IF NOT EXISTS idx_certifications_user ON certifications(user);
            CREATE INDEX IF NOT EXISTS idx_certifications_machine ON certifications(machine_id);
            CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user);
            CREATE INDEX IF NOT EXISTS idx_sessions_machine ON sessions(machine_id);
            CREATE INDEX IF NOT EXISTS idx_sessions_active ON sessions(is_active);"
        )?;
        Ok(())
    }

    // Machines
    pub fn create_machine(
        conn: &Connection,
        name: String,
        admin: String,
    ) -> Result<Machine, ApiErrorKind> {
        let id = Uuid::new_v4().to_string();
        let created_at = Utc::now().to_rfc3339();

        conn.execute(
            "INSERT INTO machines (id, name, total_hours, current_user, admin, created_at)
             VALUES (?, ?, ?, ?, ?, ?)",
            rusqlite::params![&id, &name, 0.0, None::<String>, &admin, &created_at],
        )
        .map_err(|_| ApiErrorKind::DatabaseError)?;

        Ok(Machine {
            id,
            name,
            total_hours: 0.0,
            current_user: None,
            admin,
            created_at,
        })
    }

    pub fn get_all_machines(conn: &Connection) -> Result<Vec<Machine>, ApiErrorKind> {
        let mut stmt = conn
            .prepare("SELECT id, name, total_hours, current_user, admin, created_at FROM machines ORDER BY created_at DESC")
            .map_err(|_| ApiErrorKind::DatabaseError)?;

        let machines = stmt
            .query_map([], |row| {
                Ok(Machine {
                    id: row.get(0)?,
                    name: row.get(1)?,
                    total_hours: row.get(2)?,
                    current_user: row.get(3)?,
                    admin: row.get(4)?,
                    created_at: row.get(5)?,
                })
            })
            .map_err(|_| ApiErrorKind::DatabaseError)?
            .collect::<SqliteResult<Vec<_>>>()
            .map_err(|_| ApiErrorKind::DatabaseError)?;

        Ok(machines)
    }

    pub fn get_machine(conn: &Connection, id: &str) -> Result<Machine, ApiErrorKind> {
        let mut stmt = conn
            .prepare("SELECT id, name, total_hours, current_user, admin, created_at FROM machines WHERE id = ?")
            .map_err(|_| ApiErrorKind::DatabaseError)?;

        stmt.query_row([id], |row| {
            Ok(Machine {
                id: row.get(0)?,
                name: row.get(1)?,
                total_hours: row.get(2)?,
                current_user: row.get(3)?,
                admin: row.get(4)?,
                created_at: row.get(5)?,
            })
        })
        .optional()
        .map_err(|_| ApiErrorKind::DatabaseError)?
        .ok_or(ApiErrorKind::MachineNotFound)
    }

    // Certifications
    pub fn create_certification(
        conn: &Connection,
        user: String,
        machine_id: String,
    ) -> Result<Certification, ApiErrorKind> {
        let id = Uuid::new_v4().to_string();
        let certified_at = Utc::now().to_rfc3339();

        conn.execute(
            "INSERT INTO certifications (id, user, machine_id, certified_at, is_active)
             VALUES (?, ?, ?, ?, ?)",
            rusqlite::params![&id, &user, &machine_id, &certified_at, true],
        )
        .map_err(|_| ApiErrorKind::DatabaseError)?;

        Ok(Certification {
            id,
            user,
            machine_id,
            certified_at,
            is_active: true,
        })
    }

    pub fn is_user_certified(conn: &Connection, user: &str, machine_id: &str) -> Result<bool, ApiErrorKind> {
        let mut stmt = conn
            .prepare("SELECT 1 FROM certifications WHERE user = ? AND machine_id = ? AND is_active = true")
            .map_err(|_| ApiErrorKind::DatabaseError)?;

        let result = stmt
            .query_row([user, machine_id], |_| Ok(()))
            .optional()
            .map_err(|_| ApiErrorKind::DatabaseError)?;

        Ok(result.is_some())
    }

    // Sessions
    pub fn create_session(
        conn: &Connection,
        user: String,
        machine_id: String,
    ) -> Result<Session, ApiErrorKind> {
        let id = Uuid::new_v4().to_string();
        let start_time = Utc::now().to_rfc3339();

        conn.execute(
            "INSERT INTO sessions (id, user, machine_id, start_time, end_time, is_active)
             VALUES (?, ?, ?, ?, ?, ?)",
            rusqlite::params![&id, &user, &machine_id, &start_time, None::<String>, true],
        )
        .map_err(|_| ApiErrorKind::DatabaseError)?;

        Ok(Session {
            id,
            user,
            machine_id,
            start_time,
            end_time: None,
            is_active: true,
        })
    }

    pub fn get_active_session(
        conn: &Connection,
        user: &str,
        machine_id: &str,
    ) -> Result<Option<Session>, ApiErrorKind> {
        let mut stmt = conn
            .prepare(
                "SELECT id, user, machine_id, start_time, end_time, is_active FROM sessions
                 WHERE user = ? AND machine_id = ? AND is_active = true"
            )
            .map_err(|_| ApiErrorKind::DatabaseError)?;

        stmt.query_row([user, machine_id], |row| {
            Ok(Session {
                id: row.get(0)?,
                user: row.get(1)?,
                machine_id: row.get(2)?,
                start_time: row.get(3)?,
                end_time: row.get(4)?,
                is_active: row.get(5)?,
            })
        })
        .optional()
        .map_err(|_| ApiErrorKind::DatabaseError)
    }

    pub fn end_session(conn: &Connection, session_id: &str) -> Result<Session, ApiErrorKind> {
        let end_time = Utc::now().to_rfc3339();

        conn.execute(
            "UPDATE sessions SET end_time = ?, is_active = false WHERE id = ?",
            rusqlite::params![&end_time, session_id],
        )
        .map_err(|_| ApiErrorKind::DatabaseError)?;

        let mut stmt = conn
            .prepare("SELECT id, user, machine_id, start_time, end_time, is_active FROM sessions WHERE id = ?")
            .map_err(|_| ApiErrorKind::DatabaseError)?;

        stmt.query_row([session_id], |row| {
            Ok(Session {
                id: row.get(0)?,
                user: row.get(1)?,
                machine_id: row.get(2)?,
                start_time: row.get(3)?,
                end_time: row.get(4)?,
                is_active: row.get(5)?,
            })
        })
        .map_err(|_| ApiErrorKind::DatabaseError)
    }

    pub fn get_user_history(conn: &Connection, user: &str) -> Result<Vec<UsageHistory>, ApiErrorKind> {
        let mut stmt = conn
            .prepare(
                "SELECT s.user, s.machine_id, m.name as machine_name, s.start_time, s.end_time,
                        CASE WHEN s.end_time IS NOT NULL
                             THEN (julianday(s.end_time) - julianday(s.start_time)) * 24.0
                             ELSE NULL
                        END as duration_hours
                 FROM sessions s
                 JOIN machines m ON s.machine_id = m.id
                 WHERE s.user = ?
                 ORDER BY s.start_time DESC"
            )
            .map_err(|_| ApiErrorKind::DatabaseError)?;

        let history = stmt
            .query_map([user], |row| {
                Ok(UsageHistory {
                    user: row.get(0)?,
                    machine_id: row.get(1)?,
                    machine_name: row.get(2)?,
                    start_time: row.get(3)?,
                    end_time: row.get(4)?,
                    duration_hours: row.get(5)?,
                })
            })
            .map_err(|_| ApiErrorKind::DatabaseError)?
            .collect::<SqliteResult<Vec<_>>>()
            .map_err(|_| ApiErrorKind::DatabaseError)?;

        Ok(history)
    }

    pub fn update_machine_total_hours(
        conn: &Connection,
        machine_id: &str,
        hours: f64,
    ) -> Result<(), ApiErrorKind> {
        conn.execute(
            "UPDATE machines SET total_hours = total_hours + ? WHERE id = ?",
            rusqlite::params![hours, machine_id],
        )
        .map_err(|_| ApiErrorKind::DatabaseError)?;

        Ok(())
    }

    pub fn update_machine_current_user(
        conn: &Connection,
        machine_id: &str,
        user: Option<String>,
    ) -> Result<(), ApiErrorKind> {
        conn.execute(
            "UPDATE machines SET current_user = ? WHERE id = ?",
            rusqlite::params![user, machine_id],
        )
        .map_err(|_| ApiErrorKind::DatabaseError)?;

        Ok(())
    }
}
