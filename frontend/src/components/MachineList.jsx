// src/components/MachineList.jsx
//
// Fetches all machines from the backend REST API.
// Falls back to mock data during development if needed.

import { useEffect, useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { USE_MOCK_DATA } from '../constants';
import { MOCK_MACHINES } from '../mockData';
import { api } from '../utils/api';
import MachineCard from './MachineCard';

export default function MachineList() {
  const { publicKey } = useWallet();
  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function fetchMachines() {
    if (USE_MOCK_DATA) {
      setMachines(MOCK_MACHINES);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await api.getMachines();
      const machineData = response.data || [];
      
      setMachines(machineData);
    } catch (err) {
      console.error('Failed to fetch machines:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMachines();
  }, []);

  if (loading) return <section><h2>Machines</h2><p>Loading…</p></section>;
  if (error) return <section><h2>Machines</h2><p className="error">Error: {error}</p></section>;

  return (
    <section className="machine-list">
      <h2>Machines</h2>
      {machines.length === 0 ? (
        <p>No machines registered yet.</p>
      ) : (
        <div className="cards">
          {machines.map((m) => (
            <MachineCard
              key={m.id}
              machine={m}
              onActionComplete={fetchMachines}
            />
          ))}
        </div>
      )}
    </section>
  );
}
