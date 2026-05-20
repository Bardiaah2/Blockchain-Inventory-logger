use actix_web::{web, HttpRequest, HttpResponse};
use serde_json::json;
use chrono::Utc;

use crate::models::*;
use crate::db::Database;
use crate::errors::ApiErrorKind;
use crate::DbPool;

pub fn configure_routes(cfg: &mut web::ServiceConfig) {
    cfg.service(
        web::scope("/api")
            .route("/machines", web::get().to(get_machines))
            .route("/machines", web::post().to(create_machine))
            .route("/machines/{id}", web::get().to(get_machine))
            .route("/certifications", web::post().to(certify_user))
            .route("/check-in", web::post().to(check_in))
            .route("/check-out", web::post().to(check_out))
            .route("/sessions/{user}", web::get().to(get_user_sessions))
            .route("/health", web::get().to(health_check))
    );
}

async fn health_check() -> HttpResponse {
    HttpResponse::Ok().json(json!({
        "status": "ok",
        "timestamp": Utc::now().to_rfc3339()
    }))
}

async fn get_machines(db: web::Data<DbPool>) -> Result<HttpResponse, ApiErrorKind> {
    let conn = db.lock().unwrap();
    let machines = Database::get_all_machines(&conn)?;
    Ok(HttpResponse::Ok().json(ApiResponse::ok(machines)))
}

async fn create_machine(
    db: web::Data<DbPool>,
    req: HttpRequest,
    body: web::Json<CreateMachineRequest>,
) -> Result<HttpResponse, ApiErrorKind> {
    let admin = req
        .headers()
        .get("X-Admin")
        .and_then(|h| h.to_str().ok())
        .unwrap_or("admin")
        .to_string();

    if body.name.is_empty() || body.name.len() > 64 {
        return Err(ApiErrorKind::InvalidInput);
    }

    let conn = db.lock().unwrap();
    let machine = Database::create_machine(&conn, body.name.clone(), admin)?;
    Ok(HttpResponse::Created().json(ApiResponse::ok(machine)))
}

async fn get_machine(
    db: web::Data<DbPool>,
    path: web::Path<String>,
) -> Result<HttpResponse, ApiErrorKind> {
    let machine_id = path.into_inner();
    let conn = db.lock().unwrap();
    let machine = Database::get_machine(&conn, &machine_id)?;
    Ok(HttpResponse::Ok().json(ApiResponse::ok(machine)))
}

async fn certify_user(
    db: web::Data<DbPool>,
    req: HttpRequest,
    body: web::Json<CreateCertificationRequest>,
) -> Result<HttpResponse, ApiErrorKind> {
    let _admin = req
        .headers()
        .get("X-Admin")
        .and_then(|h| h.to_str().ok())
        .ok_or(ApiErrorKind::Unauthorized)?;

    let conn = db.lock().unwrap();
    
    // Verify machine exists
    Database::get_machine(&conn, &body.machine_id)?;

    let certification = Database::create_certification(
        &conn,
        body.user.clone(),
        body.machine_id.clone(),
    )?;

    Ok(HttpResponse::Created().json(ApiResponse::ok(certification)))
}

async fn check_in(
    db: web::Data<DbPool>,
    body: web::Json<CheckInRequest>,
) -> Result<HttpResponse, ApiErrorKind> {
    let conn = db.lock().unwrap();

    // Verify user is certified
    let is_certified = Database::is_user_certified(&conn, &body.user, &body.machine_id)?;
    if !is_certified {
        return Err(ApiErrorKind::UserNotCertified);
    }

    // Verify machine exists and is not in use
    let machine = Database::get_machine(&conn, &body.machine_id)?;
    if machine.current_user.is_some() {
        return Err(ApiErrorKind::MachineInUse);
    }

    // Create session
    let session = Database::create_session(
        &conn,
        body.user.clone(),
        body.machine_id.clone(),
    )?;

    // Update machine current_user
    Database::update_machine_current_user(&conn, &body.machine_id, Some(body.user.clone()))?;

    Ok(HttpResponse::Created().json(ApiResponse::ok(session)))
}

async fn check_out(
    db: web::Data<DbPool>,
    body: web::Json<CheckOutRequest>,
) -> Result<HttpResponse, ApiErrorKind> {
    let conn = db.lock().unwrap();
    
    // Verify user is the one currently using the machine
    let machine = Database::get_machine(&conn, &body.machine_id)?;
    let current_user = machine.current_user.ok_or(ApiErrorKind::MachineNotInUse)?;
    
    if current_user != body.user {
        return Err(ApiErrorKind::Unauthorized);
    }

    // Get the active session
    let session = Database::get_active_session(&conn, &current_user, &body.machine_id)?
        .ok_or(ApiErrorKind::SessionNotActive)?;

    // End the session
    let ended_session = Database::end_session(&conn, &session.id)?;

    // Calculate duration and update machine total hours
    if let Some(end_time_str) = &ended_session.end_time {
        if let (Ok(start), Ok(end)) = (
            chrono::DateTime::parse_from_rfc3339(&ended_session.start_time),
            chrono::DateTime::parse_from_rfc3339(end_time_str),
        ) {
            let duration = end.signed_duration_since(start);
            let duration_hours = duration.num_seconds() as f64 / 3600.0;
            Database::update_machine_total_hours(&conn, &body.machine_id, duration_hours)?;
        }
    }

    // Clear current_user from machine
    Database::update_machine_current_user(&conn, &body.machine_id, None)?;

    Ok(HttpResponse::Ok().json(ApiResponse::ok(ended_session)))
}

async fn get_user_sessions(
    db: web::Data<DbPool>,
    path: web::Path<String>,
) -> Result<HttpResponse, ApiErrorKind> {
    let user = path.into_inner();
    let conn = db.lock().unwrap();
    let history = Database::get_user_history(&conn, &user)?;
    Ok(HttpResponse::Ok().json(ApiResponse::ok(history)))
}
