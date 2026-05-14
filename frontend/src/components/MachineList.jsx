// src/components/MachineList.jsx
//
// Fetches all Machine accounts and renders a card for each one.
// During mock-data mode (Days 1-3), uses fake data instead.

import { useEffect, useState } from 'react';
import { useProgram } from '../hooks/useProgram';
import { USE_MOCK_DATA } from '../constants';
import { MOCK_MACHINES } from '../mockData';
import MachineCard from './MachineCard';

export default function MachineList() {
  const program = useProgram();
  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState(true);

  async function fetchMachines() {
    if (USE_MOCK_DATA) {
      setMachines(MOCK_MACHINES);
      setLoading(false);
      return;
    }

    if (!program) return;

    try {
      setLoading(true);

      // TODO: Day 4
      // Fetch all machine accounts. Anchor's .all() returns:
      //   [{ publicKey: PublicKey, account: { id, name, totalHours, currentUser } }, ...]
      const accounts = await program.account.machine.all();

      // Map to a flat shape the components expect.
      const machineData = accounts.map((a) => ({
        id: a.account.id.toNumber(),
        name: a.account.name,
        totalHours: a.account.totalHours.toNumber(),
        currentUser: a.account.currentUser
          ? a.account.currentUser.toBase58()
          : null,
        publicKey: a.publicKey,
      }));

      setMachines(machineData);
    } catch (err) {
      console.error('Failed to fetch machines:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMachines();
  }, [program]);

  // TODO: Day 6 - subscribe to account changes for live updates.
  // useEffect(() => {
  //   if (!program) return;
  //   const subId = program.provider.connection.onProgramAccountChange(
  //     program.programId,
  //     () => fetchMachines()
  //   );
  //   return () => program.provider.connection.removeProgramAccountChangeListener(subId);
  // }, [program]);

  if (loading) return <section><h2>Machines</h2><p>Loading…</p></section>;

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
