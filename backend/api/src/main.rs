mod models;
mod handlers;
mod db;
mod state;
mod errors;

use actix_web::{web, App, HttpServer, middleware};
use actix_cors::Cors;
use std::env;
use std::sync::{Arc, Mutex};
use rusqlite::Connection;
use log::info;

pub type DbPool = Arc<Mutex<Connection>>;

#[actix_web::main]
async fn main() -> std::io::Result<()> {
    dotenv::dotenv().ok();
    env_logger::init_from_env(env_logger::Env::new().default_filter_or("info"));

    let database_url = env::var("DATABASE_URL").unwrap_or_else(|_| {
        "equipment_logger.db".to_string()
    });

    let conn = Connection::open(&database_url).expect("Failed to open database");
    db::Database::init_schema(&conn).expect("Failed to initialize schema");

    let db_pool = Arc::new(Mutex::new(conn));

    info!("Database initialized");

    let server_addr = env::var("SERVER_ADDR").unwrap_or_else(|_| "127.0.0.1:8000".to_string());
    info!("Starting server on {}", server_addr);

    HttpServer::new(move || {
        let cors = Cors::default()
            .allow_any_origin()
            .allow_any_method()
            .allow_any_header();

        App::new()
            .app_data(web::Data::new(db_pool.clone()))
            .wrap(cors)
            .wrap(middleware::Logger::default())
            .configure(handlers::configure_routes)
    })
    .bind(&server_addr)?
    .run()
    .await
}

