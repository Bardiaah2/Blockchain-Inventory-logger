// src/hooks/useProgram.js
//
// Returns an Anchor `Program` instance you can use to call instructions and
// fetch accounts. Returns `null` if no wallet is connected OR if we're in
// mock-data mode (no real program to talk to yet).

import { useMemo } from 'react';
import { Program, AnchorProvider } from '@coral-xyz/anchor';
import { useConnection, useAnchorWallet } from '@solana/wallet-adapter-react';
import idl from '../idl/equipment_logger.json';
import { PROGRAM_ID, USE_MOCK_DATA } from '../constants';

export function useProgram() {
  const { connection } = useConnection();
  const wallet = useAnchorWallet();

  return useMemo(() => {
    if (!wallet) return null;

    // In mock mode the IDL is a placeholder and Program construction would
    // crash. Skip it — components handle the null case.
    if (USE_MOCK_DATA) return null;

    try {
      const provider = new AnchorProvider(connection, wallet, {
        commitment: 'confirmed',
      });
      return new Program(idl, PROGRAM_ID, provider);
    } catch (err) {
      console.error('Failed to construct program:', err);
      return null;
    }
  }, [connection, wallet]);
}

