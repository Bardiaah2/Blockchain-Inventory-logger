# Backend - START HERE 🚀

## What You Have

✅ **Production-Ready REST API** (Rust/Actix-web)
✅ **Smart Contract Code** (Solana/Anchor)
✅ **SQLite Database** (Local development)

## Run It Now

```bash
cd /Users/bardia/Downloads/Blockchain-Inventory-logger/backend
cargo run --bin api
```

Then in another terminal:
```bash
curl http://127.0.0.1:8000/api/health
```

You should see: `{"status":"ok",...}`

## Next: Test the API

```bash
# Create a machine
curl -X POST http://127.0.0.1:8000/api/machines \
  -H "X-Admin: admin" \
  -H "Content-Type: application/json" \
  -d '{"name":"My Printer"}'

# List machines
curl http://127.0.0.1:8000/api/machines
```

## Files to Read

1. **This file** - You're reading it!
2. **QUICKSTART.md** - Quick reference for API
3. **api/README.md** - API documentation
4. **DEPLOYMENT_GUIDE.md** - Full setup & deployment guide

## Project Structure

```
backend/
├── api/              # REST API (run this!)
├── programs/         # Smart Contract (deploy later)
├── .env              # Configuration
└── Cargo.toml        # Workspace config
```

## Key Commands

```bash
# Start API
cargo run --bin api

# Build (optimized)
cargo build --bin api --release

# Test API
curl http://127.0.0.1:8000/api/health

# View database
sqlite3 equipment_logger.db ".tables"
```

## API Endpoints (Quick Reference)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/health` | Health check |
| GET | `/api/machines` | List all machines |
| POST | `/api/machines` | Create machine |
| GET | `/api/machines/{id}` | Get machine details |
| POST | `/api/certifications` | Certify user |
| POST | `/api/check-in` | Start using machine |
| POST | `/api/check-out` | Stop using machine |
| GET | `/api/sessions/{user}` | View usage history |

## Configuration

Create/edit `.env`:
```
DATABASE_URL=equipment_logger.db
SERVER_ADDR=127.0.0.1:8000
RUST_LOG=info
```

## Smart Contract (When Ready)

The smart contract code is in `programs/equipment_logger/`. To deploy:

```bash
# Setup Solana CLI first, then:
anchor build
anchor deploy --provider.cluster devnet
```

Copy the Program ID and add to `frontend/.env`:
```
VITE_PROGRAM_ID=<your-program-id>
```

## Troubleshooting

**Port already in use?**
- Change `SERVER_ADDR` in `.env` to a different port

**Database locked?**
- Delete `equipment_logger.db` (it will be recreated)

**Build failed?**
```bash
cargo clean
cargo build --bin api
```

## Need Help?

- **API Details**: See `api/README.md`
- **Full Guide**: See `DEPLOYMENT_GUIDE.md`
- **Code Comments**: Check source files in `api/src/`

## Summary

You have a working REST API. Test it now, deploy the smart contract when ready, and connect the frontend later.

Happy coding! 🎉
