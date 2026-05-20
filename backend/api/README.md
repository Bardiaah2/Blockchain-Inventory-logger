# Equipment Logger Backend API

A Rust REST API for managing equipment usage logging with certification and session tracking.

## Features

- ✅ Machine management (create, list, get)
- ✅ User certification for machines
- ✅ Check-in/Check-out sessions
- ✅ Usage history tracking
- ✅ SQLite local database
- ✅ CORS support for frontend integration
- 🔄 Ready for Solana smart contract integration

## Prerequisites

- Rust 1.70+
- Cargo

## Setup & Installation

### 1. Install Dependencies

```bash
cd backend
cargo build
```

### 2. Configure Environment

```bash
cp api/.env.example api/.env
```

### 3. Run the API

```bash
cargo run --bin api
```

The API will start on `http://127.0.0.1:8000`

## API Endpoints

### Health Check
- `GET /api/health` - Check if API is running

### Machines
- `GET /api/machines` - List all machines
- `POST /api/machines` - Register a new machine
  ```json
  {
    "name": "Bambu Lab X1C"
  }
  ```
- `GET /api/machines/{id}` - Get machine details

### Certifications
- `POST /api/certifications` - Certify a user for a machine
  ```json
  {
    "user": "wallet_address",
    "machine_id": "machine_uuid"
  }
  ```

### Sessions (Check-In/Out)
- `POST /api/check-in` - Start a usage session
  ```json
  {
    "machine_id": "machine_uuid"
  }
  ```
- `POST /api/check-out` - End a usage session
  ```json
  {
    "machine_id": "machine_uuid"
  }
  ```

### Usage History
- `GET /api/sessions/{user}` - Get all sessions for a user

## Database

The API uses SQLite with automatic migrations. The database file (`equipment_logger.db`) is created in the project root on first run.

### Schema

**machines** - Machine inventory
- id: UUID
- name: String
- total_hours: Float (cumulative usage)
- current_user: Optional<String> (Solana pubkey)
- admin: String (who registered it)
- created_at: DateTime

**certifications** - User permissions per machine
- id: UUID
- user: String (Solana pubkey)
- machine_id: UUID (FK to machines)
- certified_at: DateTime
- is_active: Boolean

**sessions** - Usage tracking
- id: UUID
- user: String (Solana pubkey)
- machine_id: UUID (FK to machines)
- start_time: DateTime
- end_time: Optional<DateTime>
- is_active: Boolean

## Integration with Frontend

Update `frontend/.env` with:
```
VITE_API_URL=http://127.0.0.1:8000
```

Then modify the frontend to use the REST API instead of (or alongside) the smart contract for initial data loading.

## Next Steps

1. **Wallet Integration** - Extract user from Solana wallet in check-in/out
2. **On-Chain Sync** - Periodically sync local data to smart contract
3. **Authentication** - Verify Solana wallet signatures for admin actions
4. **Pagination** - Add pagination to machine and session lists
5. **Analytics** - Add endpoints for usage statistics

## Project Structure

```
api/
├── src/
│   ├── main.rs       - App initialization and routes
│   ├── handlers.rs   - HTTP request handlers
│   ├── models.rs     - Data models and DTOs
│   ├── db.rs         - Database operations
│   ├── errors.rs     - Error handling
│   └── state.rs      - App state
├── migrations/       - SQL migration files
├── Cargo.toml        - Dependencies
└── .env.example      - Configuration template
```
