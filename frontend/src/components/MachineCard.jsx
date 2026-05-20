// src/components/MachineCard.jsx
//
// One machine. Shows its name, status, and Check In / Check Out buttons.
// Calls backend REST API instead of blockchain.

import { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import toast from 'react-hot-toast';

import { api } from '../utils/api';
import { USE_MOCK_DATA } from '../constants';

export default function MachineCard({ machine, onActionComplete }) {
  const { publicKey } = useWallet();
  const [pending, setPending] = useState(false);

  const isAvailable = machine.current_user === null;
  const userAddr = publicKey?.toBase58();
  const isMine = userAddr && machine.current_user === userAddr;

  async function handleCheckIn() {
    if (!publicKey) {
      toast.error('Wallet not connected');
      return;
    }

    if (USE_MOCK_DATA) {
      toast.success('(Mock) Checked in!');
      return;
    }

    setPending(true);
    const toastId = toast.loading('Checking in…');

    try {
      await api.checkIn(publicKey.toBase58(), machine.id);
      toast.success('Checked in!', { id: toastId });
      onActionComplete?.();
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Check-in failed', { id: toastId });
    } finally {
      setPending(false);
    }
  }

  async function handleCheckOut() {
    if (!publicKey) {
      toast.error('Wallet not connected');
      return;
    }

    if (USE_MOCK_DATA) {
      toast.success('(Mock) Checked out!');
      return;
    }

    setPending(true);
    const toastId = toast.loading('Checking out…');

    try {
      await api.checkOut(publicKey.toBase58(), machine.id);
      toast.success('Checked out!', { id: toastId });
      onActionComplete?.();
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Check-out failed', { id: toastId });
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="machine-card">
      <h3>{machine.name}</h3>
      <p className="meta">Total hours: {machine.total_hours || 0}</p>
      <p className="status">
        {isAvailable
          ? '🟢 Available'
          : isMine
          ? '🟡 In use by you'
          : `🔴 In use by ${machine.current_user.slice(0, 4)}…${machine.current_user.slice(-4)}`}
      </p>

      {isAvailable && (
        <button onClick={handleCheckIn} disabled={pending || !publicKey}>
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
