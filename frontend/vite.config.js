import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// IMPORTANT: Solana libraries expect Node's `Buffer` global to exist.
// Vite doesn't provide it by default in the browser, so we polyfill it here.
// Without this, you'll see cryptic "Buffer is not defined" errors at runtime.
export default defineConfig({
  plugins: [react()],
  define: {
    'process.env': {},
    global: 'globalThis',
  },
  resolve: {
    alias: {
      buffer: 'buffer/',
    },
  },
  optimizeDeps: {
    include: ['buffer'],
  },
});
