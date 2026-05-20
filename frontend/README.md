# Equipment Usage Logger — Frontend

Solana dApp frontend for tracking equipment check-in/out on-chain. Connects to an Anchor program on devnet.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy env template and fill in values
cp .env.example .env
# Then edit .env: VITE_PROGRAM_ID, VITE_ADMIN_PUBKEY

# 3. Run the dev server
npm run dev
```

Open http://localhost:5173. You'll need Phantom or Solflare with devnet selected and some devnet SOL.

## Project Structure

```
src/
├── main.jsx              ← Entry point, wallet provider setup
├── App.jsx               ← Top-level layout
├── constants.js          ← Program ID, cluster, USE_MOCK_DATA flag
├── mockData.js           ← Fake data for early development
├── index.css             ← All styling
│
├── hooks/
│   └── useProgram.js     ← Returns Anchor Program instance
│
├── utils/
│   └── pdas.js           ← PDA derivation helpers ⚠️ VERIFY SEEDS WITH PARTNER
│
├── idl/
│   └── equipment_logger.json   ← Replace with partner's compiled IDL
│
└── components/
    ├── MachineList.jsx   ← Fetches and lists machines
    ├── MachineCard.jsx   ← One machine + check in/out buttons
    ├── UsageHistory.jsx  ← User's past sessions
    └── AdminPanel.jsx    ← Admin-only: register machine, certify user
```

## How to Use This Skeleton

The code is full of `TODO` comments showing what to fill in on each day. Search for `TODO` to find them all.

**Days 1-3:** Keep `USE_MOCK_DATA = true` in `constants.js`. Build the UI with fake data. Everything runs but no real chain calls happen.

**Day 3:** Get the real IDL and program ID from your partner. Update `.env`, replace `src/idl/equipment_logger.json`, and verify the PDA seeds in `src/utils/pdas.js` match theirs.

**Day 4+:** Flip `USE_MOCK_DATA = false` and start hitting the real program.

## Where Bugs Will Come From

1. **PDA seed mismatches** (`src/utils/pdas.js`) — verify byte-for-byte with your partner
2. **Account name mismatches** in `.accounts({})` calls — must match Rust instruction account names
3. **Struct field offsets** in `memcmp` filters (see `UsageHistory.jsx`) — depends on partner's field ordering
4. **Buffer not defined** errors — should be handled by `vite.config.js` polyfill; if you see it, that file is the place to look

## Notes for Your Partner

When you deploy and share the IDL with me, also tell me:
- The seed scheme for every PDA-derived account
- The exact account names in each instruction (the keys in `#[derive(Accounts)]`)
- Whether there's a Config account with a machine counter, and its PDA seeds
- The byte offset of the `user` field in the Session struct (for memcmp filtering)
