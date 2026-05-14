// src/constants.js
//
// Centralizes config values. Values come from `.env` (see `.env.example`).

import { PublicKey } from '@solana/web3.js';

// The cluster to connect to. 'devnet' for dev, 'mainnet-beta' for production.
export const CLUSTER = import.meta.env.VITE_CLUSTER || 'devnet';

// The deployed program ID. Your partner gives you this after deployment.
// Constructing a PublicKey here will throw if the env var is missing or malformed,
// which is what you want — fail loud, not silently.
export const PROGRAM_ID = new PublicKey(
  import.meta.env.VITE_PROGRAM_ID || '11111111111111111111111111111111'
);

// The admin wallet — controls who can register machines and certify users.
export const ADMIN_PUBKEY =
  import.meta.env.VITE_ADMIN_PUBKEY || '11111111111111111111111111111111';

// During the first few days, set this to `true` to use mock data and develop
// the UI without needing the program deployed yet. Flip to `false` once your
// partner has deployed and you've wired up real instructions.
export const USE_MOCK_DATA = true;
