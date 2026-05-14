// src/components/MachineCard.jsx
//
// One machine. Shows its name, status, and Check In / Check Out buttons.
// Day 5 work: wire up the actual program calls.

import { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { SystemProgram } from '@solana/web3.js';
import { BN } from '@coral-xyz/anchor';
import toast from 'react-hot-toast';

import { useProgram } from '../hooks/useProgram';
import { getMachinePda, getSessionPda, getCertificationPda } from '../utils/pdas';
import { USE_MOCK_DATA } from '../constants';

export default function MachineCard({ machine, onActionComplete }) {
  const program = useProgram();
  const { publicKey } = useWallet();
  const [pending, setPending] = useState(false);

  const isAvailable = machine.currentUser === null;
  const isMine =
    publicKey && machine.currentUser === publicKey.toBase58();

  async function handleCheckIn() {
    if (USE_MOCK_DATA) {
      toast.success('(Mock) Checked in!');
      return;
    }
    if (!program || !publicKey) return;

    setPending(true);
    const toastId = toast.loading('Awaiting signature…');

    try {
      // TODO: Day 5 - confirm the actual account names with your partner's IDL.
      // The keys in `.accounts({})` must match the names in the Rust instruction.
      const machinePda = getMachinePda(machine.id);
      const sessionPda = getSessionPda(machine.id, publicKey);
      const certPda = getCertificationPda(publicKey, machine.id);

      const sig = await program.methods
        .checkIn(new BN(machine.id))
        .accounts({
          machine: machinePda,
          session: sessionPda,
          certification: certPda,
          user: publicKey,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      toast.loading('Confirming…', { id: toastId });
      await program.provider.connection.confirmTransaction(sig, 'confirmed');

      toast.success('Checked in!', { id: toastId });
      onActionComplete?.();
    } catch (err) {
      console.error(err);
      // Anchor errors usually have a `.error.errorMessage` field with the
      // human-readable reason. Fall back to err.message.
      const msg = err?.error?.errorMessage || err?.message || 'Check-in failed';
      toast.error(msg, { id: toastId });
    } finally {
      setPending(false);
    }
  }

  async function handleCheckOut() {
    if (USE_MOCK_DATA) {
      toast.success('(Mock) Checked out!');
      return;
    }
    if (!program || !publicKey) return;

    setPending(true);
    const toastId = toast.loading('Awaiting signature…');

    try {
      const machinePda = getMachinePda(machine.id);
      const sessionPda = getSessionPda(machine.id, publicKey);

      const sig = await program.methods
        .checkOut(new BN(machine.id))
        .accounts({
          machine: machinePda,
          session: sessionPda,
          user: publicKey,
        })
        .rpc();

      toast.loading('Confirming…', { id: toastId });
      await program.provider.connection.confirmTransaction(sig, 'confirmed');

      toast.success('Checked out!', { id: toastId });
      onActionComplete?.();
    } catch (err) {
      console.error(err);
      const msg = err?.error?.errorMessage || err?.message || 'Check-out failed';
      toast.error(msg, { id: toastId });
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="machine-card">
      <h3>{machine.name}</h3>
      <p className="meta">Total hours: {machine.totalHours}</p>
      <p className="status">
        {isAvailable
          ? '🟢 Available'
          : isMine
          ? '🟡 In use by you'
          : `🔴 In use by ${machine.currentUser.slice(0, 4)}…${machine.currentUser.slice(-4)}`}
      </p>

      {isAvailable && (
        <button onClick={handleCheckIn} disabled={pending}>
          {pending ? 'Pending…' : 'Check In'}
        </button>
      )}
      {isMine && (
        <button onClick={handleCheckOut} disabled={pending}>
          {pending ? 'Pending…' : 'Check Out'}
        </button>
      )}
    </div>
  );
}
