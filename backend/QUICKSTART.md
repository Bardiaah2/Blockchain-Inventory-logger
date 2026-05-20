# Backend - REST API & Smart Contract

## Current Status

✅ **REST API** - Fully built and tested with Actix-web (Rust)
📋 **Smart Contract** - Code written and ready (Anchor/Solana)

## Backend API Quick Start

### Run the API

```bash
cd backend
cargo run --bin api
```

The API will start on `http://127.0.0.1:8000`

### Test the API

```bash
# Health check
curl http://127.0.0.1:8000/api/health

# Create a machine
curl -X POST http://127.0.0.1:8000/api/machines \
  -H "Content-Type: application/json" \
  -H "X-Admin: admin-wallet" \
  -d '{"name": "Bambu Lab X1C"}'

# List all machines
curl http://127.0.0.1:8000/api/machines

# Get single machine
curl http://127.0.0.1:8000/api/machines/{machine_id}
```

## API Endpoints

### Health & Status
- `GET /api/health` - Check API status

### Machines
- `GET /api/machines` - List all machines
- `POST /api/machines` - Create new machine
- `GET /api/machines/{id}` - Get machine details

### Certifications
- `POST /api/certifications` - Certify user for a machine

### Sessions (Usage)
- `POST /api/check-in` - Start using a machine
- `POST /api/check-out` - Stop using a machine
- `GET /api/sessions/{user}` - Get user's usage history

## Project Structure

```
backend/
├── api/                           # REST API
│   ├── src/
│   │   ├── main.rs              # Server setup
│   │   ├── handlers.rs          # HTTP handlers
│   │   ├── models.rs            # Data structures
│   │   ├── db.rs                # Database logic
│   │   ├── errors.rs            # Error handling
│   │   └── state.rs             # App state
│   ├── migrations/              # SQL setup (auto-run)
│   ├── Cargo.toml               # Dependencies
│   └── .env.example             # Config template
│
├── programs/                      # Smart Contract (Solana/Anchor)
│   └── equipment_logger/
│       └── src/lib.rs           # Contract code
│
├── Anchor.toml                    # Anchor config
├── Cargo.toml                     # Workspace config
└── .env                           # Local config
```

## Database

SQLite local database with automatic schema initialization. File: `equipment_logger.db`

**Schema:**
- `machines` - Equipment inventory
- `certifications` - User permissions
- `sessions` - Usage tracking

## Configuration

Create `.env` file or use environment variables:

```bash
DATABASE_URL=equipment_logger.db       # SQLite file path
SERVER_ADDR=127.0.0.1:8000            # API listen address
RUST_LOG=info                           # Log level
SOLANA_CLUSTER=devnet                  # For future SC integration
```

## Next Steps: Solana Smart Contract

The smart contract code is in `programs/equipment_logger/src/lib.rs` and includes:

- Machine registration
- User certification  
- Check-in/check-out sessions
- Total hours tracking
- Event emissions

To build & deploy when ready:

```bash
# Ensure you have:
# - Anchor installed (avm install latest)
# - Solana CLI (solana --version)
# - Devnet account with SOL

anchor build
anchor deploy --provider.cluster devnet
```

The Program ID will be output and needs to be added to `frontend/.env`:

```
VITE_PROGRAM_ID=<generated-program-id>
```

## Integration Notes

### Frontend to API
The frontend currently uses mock data. To connect to the API:

1. Update `frontend/src/constants.js` to add API URL:
   ```javascript
   export const API_URL = 'http://127.0.0.1:8000/api';
   ```

2. Modify components to call REST endpoints instead of using mock data

### API to Smart Contract
Currently the API stores data locally. To sync with Solana:

1. Deploy the smart contract to Devnet
2. Update API to call Anchor instructions
3. Add wallet integration for transaction signing

## Authentication Notes

Currently uses `X-Admin` header for admin operations. In production:

- Verify Solana wallet signatures
- Use JWT tokens
- Implement rate limiting
- Add audit logging

## Troubleshooting

**Port already in use:**
```bash
# Change port in .env
SERVER_ADDR=127.0.0.1:8001
```

**Database locked:**
```bash
# Remove and recreate
rm equipment_logger.db
cargo run --bin api
```

**Build issues:**
```bash
# Clean and rebuild
cargo clean
cargo build --bin api
```

## Tech Stack

- **Language**: Rust
- **Web Framework**: Actix-web 4.4
- **Database**: SQLite + rusqlite 0.31
- **Smart Contract**: Anchor 1.0
- **Async Runtime**: Tokio
- **Serialization**: Serde/JSON

---

Once you get the Solana environment set up, let me know and we can deploy the smart contract!
