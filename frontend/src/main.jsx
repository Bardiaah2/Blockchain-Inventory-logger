// src/main.jsx
//
// This is the entry point. It does two important things:
//   1. Polyfills Buffer (Solana libs need this in the browser).
//   2. Wraps the app in the Solana wallet provider stack.
//
// You shouldn't need to touch this file much after Day 1.

import { Buffer } from 'buffer';
window.Buffer = Buffer;

import React, { useMemo } from 'react';
import ReactDOM from 'react-dom/client';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import {
  PhantomWalletAdapter,
  SolflareWalletAdapter,
} from '@solana/wallet-adapter-wallets';
import { clusterApiUrl } from '@solana/web3.js';
import { Toaster } from 'react-hot-toast';

// Required CSS for the wallet adapter modal.
import '@solana/wallet-adapter-react-ui/styles.css';
import './index.css';

import App from './App';
import { CLUSTER } from './constants';

function Root() {
  // The RPC endpoint — devnet for development.
  const endpoint = useMemo(() => clusterApiUrl(CLUSTER), []);

  // The list of wallets users can connect with.
  // Add more adapters here if you want to support Backpack, Glow, etc.
  const wallets = useMemo(
    () => [new PhantomWalletAdapter(), new SolflareWalletAdapter()],
    []
  );

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <App />
          <Toaster position="bottom-right" />
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<Root />);
