import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  define: { global: 'globalThis' },
  resolve: { alias: { buffer: 'buffer' } },
  optimizeDeps: { include: ['simple-peer', 'buffer', 'events', 'process'] },
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/ws': { target: 'ws://localhost:8090', ws: true },
    },
  },
  build: { outDir: 'dist' },
});
