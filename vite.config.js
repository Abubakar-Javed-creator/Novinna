import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { novinnaRoomRelayPlugin } from './viteRoomRelay';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), novinnaRoomRelayPlugin()],
  server: {
    port: 3000,
    host: true,
    open: false,
  },
  preview: {
    host: true,
  },
});
