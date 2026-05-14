// src/App.jsx
//
// The top-level layout. Shows:
//   - A header with the wallet connect button
//   - The machine list (always visible once connected)
//   - The user's usage history (always visible once connected)
//   - The admin panel (visible only if the connected wallet is the admin)

import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';

import MachineList from './components/MachineList';
import UsageHistory from './components/UsageHistory';
import AdminPanel from './components/AdminPanel';
import { ADMIN_PUBKEY } from './constants';

export default function App() {
  const { publicKey, connected } = useWallet();

  // Check if connected wallet is the admin.
  // For a real app you might fetch this from an on-chain Config account.
  const isAdmin = connected && publicKey?.toBase58() === ADMIN_PUBKEY;

  return (
    <div className="app">
      <header className="header">
        <h1>Equipment Usage Logger</h1>
        <WalletMultiButton />
      </header>

      <main className="main">
        {!connected ? (
          <div className="empty-state">
            <p>Connect your wallet to get started.</p>
            <p className="hint">
              You'll need Phantom or Solflare with devnet selected and some
              devnet SOL. Get some from faucet.solana.com.
            </p>
          </div>
        ) : (
          <>
            {isAdmin && <AdminPanel />}
            <MachineList />
            <UsageHistory />
          </>
        )}
      </main>
    </div>
  );
}
