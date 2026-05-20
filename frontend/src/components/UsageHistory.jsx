// src/components/UsageHistory.jsx
//
// Fetches and displays the connected user's session history from the backend.

import { useEffect, useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { USE_MOCK_DATA } from '../constants';
import { MOCK_SESSIONS } from '../mockData';
import { api } from '../utils/api';

export default function UsageHistory() {
  const { publicKey } = useWallet();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchSessions() {
      if (USE_MOCK_DATA) {
        setSessions(MOCK_SESSIONS);
        setLoading(false);
        return;
      }

      if (!publicKey) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const response = await api.getUserSessions(publicKey.toBase58());
        const sessionData = response.data || [];

        // Sort newest first
        sessionData.sort((a, b) => new Date(b.start_time) - new Date(a.start_time));
        setSessions(sessionData);
      } catch (err) {
        console.error('Failed to fetch sessions:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchSessions();
  }, [publicKey]);

  function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleString();
  }

  function formatDuration(startStr, endStr) {
    if (!endStr) return 'In progress';
    const start = new Date(startStr);
    const end = new Date(endStr);
    const minutes = Math.round((end - start) / 60000);
    if (minutes < 60) return `${minutes} min`;
    return `${(minutes / 60).toFixed(1)} hrs`;
  }

  if (loading) return <section><h2>Your History</h2><p>Loading…</p></section>;
  if (error) return <section><h2>Your History</h2><p className="error">Error: {error}</p></section>;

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
                <td>{s.machine_name || `Machine ${s.machine_id}`}</td>
                <td>{formatDate(s.start_time)}</td>
                <td>{formatDuration(s.start_time, s.end_time)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
