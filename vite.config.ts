import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/ICP-Win-Loss-Messaging-Resonance-Analyzer/',
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: false,
  },
});

