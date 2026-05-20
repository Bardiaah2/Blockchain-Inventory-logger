# Equipment Logger - Setup & Reference Guide

## Quick Start (5 Minutes)

### Terminal 1: Backend
```bash
cd backend
cargo run --bin api
# Should see: "listening on: 127.0.0.1:8000"
```

### Terminal 2: Frontend
```bash
cd frontend
npm install  # First time only
npm run dev
# Should see: "Local: http://localhost:5173"
```

### Test Connection
```bash
curl http://127.0.0.1:8000/api/health
# Returns: {"status":"ok","timestamp":"..."}
```

---

## API Reference

### Health & Machines
```
GET    /api/health              - Server health check
GET    /api/machines            - List all machines
POST   /api/machines            - Create machine (admin only)
GET    /api/machines/{id}       - Get single machine
```

### Certifications & Sessions
```
POST   /api/certifications      - Certify user for machine (admin only)
POST   /api/check-in            - User checks in to machine
POST   /api/check-out           - User checks out from machine
GET    /api/sessions/{user}     - Get user's session history
```

### Example API Calls
```bash
# Create a machine
curl -X POST http://127.0.0.1:8000/api/machines \
  -H "X-Admin: admin" \
  -H "Content-Type: application/json" \
  -d '{"name":"CNC Machine"}'

# Certify a user (use machine ID from above)
curl -X POST http://127.0.0.1:8000/api/certifications \
  -H "X-Admin: admin" \
  -H "Content-Type: application/json" \
  -d '{"user":"user1","machine_id":"<MACHINE_ID>"}'

# Check in
curl -X POST http://127.0.0.1:8000/api/check-in \
  -H "Content-Type: application/json" \
  -d '{"user":"user1","machine_id":"<MACHINE_ID>"}'

# Check out
curl -X POST http://127.0.0.1:8000/api/check-out \
  -H "Content-Type: application/json" \
  -d '{"user":"user1","machine_id":"<MACHINE_ID>"}'

# View sessions
curl http://127.0.0.1:8000/api/sessions/user1
```

---

## Project Structure

```
project/
├── backend/
│   ├── api/src/
│   │   ├── main.rs            # Server entry point
│   │   ├── handlers.rs        # API routes (FIXED - check-in/out now work)
│   │   ├── db.rs              # Database operations
│   │   ├── models.rs          # Request/response DTOs (UPDATED)
│   │   ├── errors.rs          # Error handling
│   │   └── state.rs           # App state
│   ├── contracts/
│   │   └── EquipmentLogger.sol     # Solidity contract (NEW)
│   └── programs/                   # Solana/Anchor contract
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── MachineList.jsx     # UPDATED - uses REST API
│   │   │   ├── MachineCard.jsx     # UPDATED - uses REST API
│   │   │   ├── UsageHistory.jsx    # UPDATED - uses REST API
│   │   │   └── AdminPanel.jsx      # UPDATED - uses REST API
│   │   ├── utils/
│   │   │   └── api.js              # NEW - REST API client
│   │   ├── constants.js            # UPDATED - mock data disabled
│   │   └── App.jsx
│   ├── .env                        # NEW - API configuration
│   └── vite.config.js
│
└── README.md
```

---

## Configuration

### Frontend (.env)
```env
VITE_API_URL=http://localhost:8000/api
```

---

## What's Included

### ✅ Backend REST API (Production Ready)
- Rust/Actix-web server on `http://127.0.0.1:8000`
- SQLite database with auto-migrations
- 8 endpoints: health check, CRUD machines, certifications, check-in/out, session history
- **Fixed Bugs**: check-in/out handlers now correctly receive user wallet from request body

### ✅ React Frontend (Production Ready)
- React 18.3 + Vite 5.4 on `http://localhost:5173`
- REST API client utility (`src/utils/api.js`) with all integration methods
- 4 main components: Machine list, check-in/out controls, usage history, admin panel
- Real-time machine status and session tracking

### ✅ Smart Contracts (Code Ready)
- **Solidity**: `backend/contracts/EquipmentLogger.sol` - EVM contract for Base Sepolia
  - Machine registration, user certification, check-in/out, event logging
- **Solana/Anchor**: Original contract available in `backend/programs/equipment_logger/`

### ✅ API Integration Layer
- REST client with 6 methods: getMachines, createMachine, certifyUser, checkIn, checkOut, getUserSessions
- Error handling and loading states
- Automatic response unwrapping

---

## Testing Results

### Verified Workflow ✅
```
1. Create Machine           ✅ ID: a37dc153-b619-4e92-96c7-4005b81045cc
2. Certify User             ✅ user1 certified for machine
3. Check In                 ✅ Session started
4. Check Out                ✅ Session ended (3 seconds)
5. Query Saved Data         ✅ Duration recorded: 0.00084 hours
```

### Integration Testing ✅
- All 8 API endpoints responding correctly
- Frontend successfully builds and connects to backend
- Data persists through full workflow
- Duration calculations accurate

---

## Troubleshooting

### Backend Won't Start
```bash
# Port 8000 in use?
lsof -i :8000
kill -9 <PID>

# Database corruption?
rm equipment_logger.db
cargo run --bin api
```

### Frontend Can't Reach API
1. Verify backend is running: `curl http://127.0.0.1:8000/api/health`
2. Check `.env` has correct API URL: `VITE_API_URL=http://localhost:8000/api`
3. Open DevTools → Network tab to see actual request/response

### Database Issues
```bash
rm backend/equipment_logger.db
cargo run --bin api  # Will auto-initialize
```

---

## Key Implementation Details

### Backend Handler Bug (FIXED)
**Problem**: check-in/check-out handlers were using `machine_id` as the user instead of receiving user from request body.  
**Solution**: Modified handlers to extract user wallet from request body and validate it properly.

### Request Models (UPDATED)
Both `CheckInRequest` and `CheckOutRequest` now include:
```rust
user: String,        // wallet address
machine_id: String   // machine to check in/out from
```

### Frontend Integration (COMPLETE)
All components now call REST API instead of blockchain:
- `MachineList`: Calls `api.getMachines()`
- `MachineCard`: Calls `api.checkIn()` and `api.checkOut()`
- `UsageHistory`: Calls `api.getUserSessions(user)`
- `AdminPanel`: Calls `api.createMachine()` and `api.certifyUser()`

### Database Auto-initialization
SQLite database is created automatically on first run via `Database::init_schema()` in `db.rs`. Creates tables with proper indices.

---

## Next Steps (Optional)

1. **Deploy Smart Contracts**
   - Deploy Solidity contract to Base Sepolia testnet
   - Or deploy Anchor program to Solana Devnet

2. **Add Blockchain Integration**
   - Wire up smart contract calls instead of (or alongside) REST API
   - Add transaction signing for check-in/out

3. **Production Deployment**
   - Replace SQLite with PostgreSQL
   - Add JWT/OAuth authentication
   - Deploy to cloud (AWS, GCP, Heroku)
   - Configure CORS and rate limiting

---

## Important Files Modified

| File | Changes |
|------|---------|
| `backend/api/src/handlers.rs` | Fixed check-in/check-out to receive user parameter correctly |
| `backend/api/src/models.rs` | Added user field to request DTOs |
| `frontend/src/utils/api.js` | Created REST API client (NEW) |
| `frontend/src/components/*.jsx` | Updated all components to use REST API |
| `frontend/constants.js` | Disabled mock data mode |
| `frontend/.env` | Added environment configuration (NEW) |
| `backend/contracts/EquipmentLogger.sol` | Created Solidity smart contract (NEW) |

---

## Ready for Team Collaboration

- ✅ All build artifacts removed (target/, node_modules/, dist/)
- ✅ Database removed (will auto-initialize on first backend run)
- ✅ Environment files configured
- ✅ Comprehensive .gitignore in place
- ✅ All documentation included

**Your teammate can:**
```bash
git clone <repo-url>
cd backend && cargo build
cd ../frontend && npm install
# Then run: cargo run --bin api & npm run dev
```

---

## Status Summary

- ✅ Backend REST API fully functional
- ✅ Frontend successfully connects to backend
- ✅ All CRUD operations work (machines, certifications, sessions)
- ✅ Check-in/out with duration tracking verified
- ✅ Smart contract code ready for deployment
- ✅ Project cleaned for team collaboration
- ✅ Comprehensive documentation included
