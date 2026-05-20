use thiserror::Error;
use actix_web::{error::ResponseError, HttpResponse};
use serde_json::json;

#[derive(Error, Debug)]
pub enum ApiErrorKind {
    #[error("Machine not found")]
    MachineNotFound,

    #[error("User not certified for this machine")]
    UserNotCertified,

    #[error("Machine is already in use")]
    MachineInUse,

    #[error("Machine is not in use")]
    MachineNotInUse,

    #[error("Session not found")]
    SessionNotFound,

    #[error("Session not active")]
    SessionNotActive,

    #[error("Invalid input")]
    InvalidInput,

    #[error("Database error")]
    DatabaseError,

    #[error("Unauthorized")]
    Unauthorized,

    #[error("Internal server error")]
    InternalServerError,
}

impl ResponseError for ApiErrorKind {
    fn error_response(&self) -> HttpResponse {
        let (status, message) = match self {
            ApiErrorKind::MachineNotFound => (actix_web::http::StatusCode::NOT_FOUND, "Machine not found"),
            ApiErrorKind::UserNotCertified => (actix_web::http::StatusCode::FORBIDDEN, "User not certified for this machine"),
            ApiErrorKind::MachineInUse => (actix_web::http::StatusCode::CONFLICT, "Machine is already in use"),
            ApiErrorKind::MachineNotInUse => (actix_web::http::StatusCode::CONFLICT, "Machine is not in use"),
            ApiErrorKind::SessionNotFound => (actix_web::http::StatusCode::NOT_FOUND, "Session not found"),
            ApiErrorKind::SessionNotActive => (actix_web::http::StatusCode::CONFLICT, "Session not active"),
            ApiErrorKind::InvalidInput => (actix_web::http::StatusCode::BAD_REQUEST, "Invalid input"),
            ApiErrorKind::DatabaseError => (actix_web::http::StatusCode::INTERNAL_SERVER_ERROR, "Database error"),
            ApiErrorKind::Unauthorized => (actix_web::http::StatusCode::UNAUTHORIZED, "Unauthorized"),
            ApiErrorKind::InternalServerError => (actix_web::http::StatusCode::INTERNAL_SERVER_ERROR, "Internal server error"),
        };

        HttpResponse::build(status).json(json!({
            "success": false,
            "error": message
        }))
    }
}
