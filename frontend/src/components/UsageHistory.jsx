// src/components/UsageHistory.jsx
//
// Fetches and displays the connected user's session history.

import { useEffect, useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useProgram } from '../hooks/useProgram';
import { USE_MOCK_DATA } from '../constants';
import { MOCK_SESSIONS } from '../mockData';

export default function UsageHistory() {
  const program = useProgram();
  const { publicKey } = useWallet();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSessions() {
      if (USE_MOCK_DATA) {
        setSessions(MOCK_SESSIONS);
        setLoading(false);
        return;
      }

      if (!program || !publicKey) return;

      try {
        setLoading(true);

        // TODO: Day 4
        // Fetch only sessions for the current user using a memcmp filter.
        // The `offset` value (here: 8) skips Anchor's 8-byte discriminator
        // to land at the start of the `user` field. If your partner reorders
        // fields in the Session struct, this offset changes.
        const accounts = await program.account.session.all([
          {
            memcmp: {
              offset: 8,
              bytes: publicKey.toBase58(),
            },
          },
        ]);

        const sessionData = accounts.map((a) => ({
          user: a.account.user.toBase58(),
          machineId: a.account.machineId.toNumber(),
          startTime: a.account.startTime.toNumber(),
          endTime: a.account.endTime ? a.account.endTime.toNumber() : null,
        }));

        // Sort newest first.
        sessionData.sort((a, b) => b.startTime - a.startTime);
        setSessions(sessionData);
      } catch (err) {
        console.error('Failed to fetch sessions:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchSessions();
  }, [program, publicKey]);

  function formatDate(unixSeconds) {
    return new Date(unixSeconds * 1000).toLocaleString();
  }

  function formatDuration(start, end) {
    if (!end) return 'In progress';
    const minutes = Math.round((end - start) / 60);
    if (minutes < 60) return `${minutes} min`;
    return `${(minutes / 60).toFixed(1)} hrs`;
  }

  if (loading) return <section><h2>Your History</h2><p>Loading…</p></section>;

  return (
    <section className="history">
      <h2>Your History</h2>
      {sessions.length === 0 ? (
        <p>No sessions yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Machine</th>
              <th>Started</th>
              <th>Duration</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((s, i) => (
              <tr key={i}>
                <td>{s.machineName || `Machine #${s.machineId}`}</td>
                <td>{formatDate(s.startTime)}</td>
                <td>{formatDuration(s.startTime, s.endTime)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
