// src/utils/pdas.js
//
// PDA = Program Derived Address. These are deterministic addresses for the
// accounts your program stores data in. The frontend has to derive the same
// PDAs the program expects, using the same seeds.
//
// =====================================================================
// !!! CRITICAL: The seeds below are GUESSES. Get the real seed scheme
// from your partner and update these. A mismatch here is the #1 cause
// of "AccountNotFound" and "ConstraintSeeds" errors.
//
// Verify by logging the same PDA from both frontend and program tests
// and confirming they match byte-for-byte.
// =====================================================================

import { PublicKey } from '@solana/web3.js';
import { BN } from '@coral-xyz/anchor';
import { PROGRAM_ID } from '../constants';

/**
 * Derives the PDA for a Machine account.
 * Expected seed scheme: [b"machine", machine_id (u64 little-endian)]
 */
export function getMachinePda(machineId) {
  const [pda] = PublicKey.findProgramAddressSync(
    [
      Buffer.from('machine'),
      new BN(machineId).toArrayLike(Buffer, 'le', 8),
    ],
    PROGRAM_ID
  );
  return pda;
}

/**
 * Derives the PDA for a Session account.
 * Expected seed scheme: [b"session", user_pubkey, machine_id (u64 LE)]
 *
 * If your partner uses a different scheme (e.g. session counter instead of
 * machine id, or different ordering), update accordingly.
 */
export function getSessionPda(machineId, userPubkey) {
  const [pda] = PublicKey.findProgramAddressSync(
    [
      Buffer.from('session'),
      userPubkey.toBuffer(),
      new BN(machineId).toArrayLike(Buffer, 'le', 8),
    ],
    PROGRAM_ID
  );
  return pda;
}

/**
 * Derives the PDA for the Config account (stores admin pubkey, machine count, etc).
 * Expected seed scheme: [b"config"]
 *
 * Optional - only needed if your partner uses a Config account.
 */
export function getConfigPda() {
  const [pda] = PublicKey.findProgramAddressSync(
    [Buffer.from('config')],
    PROGRAM_ID
  );
  return pda;
}

/**
 * Derives the PDA for a Certification account (tracks which users are
 * certified on which machines).
 * Expected seed scheme: [b"certification", user_pubkey, machine_id (u64 LE)]
 */
export function getCertificationPda(userPubkey, machineId) {
  const [pda] = PublicKey.findProgramAddressSync(
    [
      Buffer.from('certification'),
      userPubkey.toBuffer(),
      new BN(machineId).toArrayLike(Buffer, 'le', 8),
    ],
    PROGRAM_ID
  );
  return pda;
}
