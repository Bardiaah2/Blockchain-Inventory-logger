// src/components/AdminPanel.jsx
//
// Only rendered when the connected wallet matches ADMIN_PUBKEY.
// Two forms: register a new machine, certify a user on a machine.
// Uses the backend REST API instead of blockchain.

import { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import toast from 'react-hot-toast';

import { api } from '../utils/api';
import { USE_MOCK_DATA } from '../constants';

export default function AdminPanel() {
  const { publicKey } = useWallet();

  const [machineName, setMachineName] = useState('');
  const [certUserInput, setCertUserInput] = useState('');
  const [certMachineId, setCertMachineId] = useState('');
  const [pending, setPending] = useState(false);

  async function handleRegisterMachine(e) {
    e.preventDefault();
    if (!machineName.trim()) return;

    if (USE_MOCK_DATA) {
      toast.success(`(Mock) Registered: ${machineName}`);
      setMachineName('');
      return;
    }

    if (!publicKey) {
      toast.error('Wallet not connected');
      return;
    }

    setPending(true);
    const toastId = toast.loading('Registering machine…');

    try {
      await api.createMachine(machineName, publicKey.toBase58());
      toast.success('Machine registered!', { id: toastId });
      setMachineName('');
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Registration failed', { id: toastId });
    } finally {
      setPending(false);
    }
  }

  async function handleCertifyUser(e) {
    e.preventDefault();

    if (!certUserInput.trim()) {
      toast.error('Please enter a user address');
      return;
    }

    const machineId = certMachineId.trim();
    if (!machineId) {
      toast.error('Please enter a machine ID');
      return;
    }

    if (USE_MOCK_DATA) {
      toast.success(`(Mock) Certified ${certUserInput.slice(0, 8)}… on machine ${machineId}`);
      setCertUserInput('');
      setCertMachineId('');
      return;
    }

    if (!publicKey) {
      toast.error('Wallet not connected');
      return;
    }

    setPending(true);
    const toastId = toast.loading('Certifying user…');

    try {
      await api.certifyUser(certUserInput, machineId, publicKey.toBase58());
      toast.success('User certified!', { id: toastId });
      setCertUserInput('');
      setCertMachineId('');
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Certification failed', { id: toastId });
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="admin-panel">
      <h2>⚙️ Admin Panel</h2>

      <form onSubmit={handleRegisterMachine}>
        <h3>Register a new machine</h3>
        <input
          type="text"
          placeholder="Machine name (e.g. Bambu Lab X1C)"
          value={machineName}
          onChange={(e) => setMachineName(e.target.value)}
          disabled={pending}
        />
        <button type="submit" disabled={pending || !machineName.trim()}>
          Register
        </button>
      </form>

      <form onSubmit={handleCertifyUser}>
        <h3>Certify a user</h3>
        <input
          type="text"
          placeholder="User wallet address"
          value={certUserInput}
          onChange={(e) => setCertUserInput(e.target.value)}
          disabled={pending}
        />
        <input
          type="text"
          placeholder="Machine ID"
          value={certMachineId}
          onChange={(e) => setCertMachineId(e.target.value)}
          disabled={pending}
        />
        <button type="submit" disabled={pending}>
          Certify
        </button>
      </form>
    </section>
  );
}
