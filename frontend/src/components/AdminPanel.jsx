// src/components/AdminPanel.jsx
//
// Only rendered when the connected wallet matches ADMIN_PUBKEY.
// Two forms: register a new machine, certify a user on a machine.

import { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { PublicKey, SystemProgram } from '@solana/web3.js';
import { BN } from '@coral-xyz/anchor';
import toast from 'react-hot-toast';

import { useProgram } from '../hooks/useProgram';
import {
  getMachinePda,
  getCertificationPda,
  getConfigPda,
} from '../utils/pdas';
import { USE_MOCK_DATA } from '../constants';

export default function AdminPanel() {
  const program = useProgram();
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
    if (!program || !publicKey) return;

    setPending(true);
    const toastId = toast.loading('Registering machine…');

    try {
      // The machine ID typically comes from an on-chain counter in your
      // Config account. Your partner's instruction will likely auto-increment
      // it and return it. Check the IDL — `register_machine` may not take an
      // ID arg, just a name.
      const configPda = getConfigPda();

      // We need to know the next machine ID *before* the tx to compute the PDA.
      // One pattern: fetch the config first, read `machineCount`, use it as the new ID.
      const config = await program.account.config.fetch(configPda);
      const newMachineId = config.machineCount.toNumber();
      const machinePda = getMachinePda(newMachineId);

      const sig = await program.methods
        .registerMachine(machineName)
        .accounts({
          config: configPda,
          machine: machinePda,
          admin: publicKey,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      await program.provider.connection.confirmTransaction(sig, 'confirmed');
      toast.success('Machine registered!', { id: toastId });
      setMachineName('');
    } catch (err) {
      console.error(err);
      const msg = err?.error?.errorMessage || err?.message || 'Registration failed';
      toast.error(msg, { id: toastId });
    } finally {
      setPending(false);
    }
  }

  async function handleCertifyUser(e) {
    e.preventDefault();

    // Validate the user pubkey before doing anything else.
    let userPubkey;
    try {
      userPubkey = new PublicKey(certUserInput);
    } catch {
      toast.error('Invalid Solana address');
      return;
    }

    const machineId = parseInt(certMachineId, 10);
    if (isNaN(machineId)) {
      toast.error('Invalid machine ID');
      return;
    }

    if (USE_MOCK_DATA) {
      toast.success(`(Mock) Certified ${certUserInput.slice(0, 8)}… on machine ${machineId}`);
      setCertUserInput('');
      setCertMachineId('');
      return;
    }
    if (!program || !publicKey) return;

    setPending(true);
    const toastId = toast.loading('Certifying user…');

    try {
      const certPda = getCertificationPda(userPubkey, machineId);
      const machinePda = getMachinePda(machineId);

      const sig = await program.methods
        .certifyUser(userPubkey, new BN(machineId))
        .accounts({
          certification: certPda,
          machine: machinePda,
          admin: publicKey,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      await program.provider.connection.confirmTransaction(sig, 'confirmed');
      toast.success('User certified!', { id: toastId });
      setCertUserInput('');
      setCertMachineId('');
    } catch (err) {
      console.error(err);
      const msg = err?.error?.errorMessage || err?.message || 'Certification failed';
      toast.error(msg, { id: toastId });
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
          type="number"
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
