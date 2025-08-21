import { defineConfig } from 'vite';
import vue2 from '@vitejs/plugin-vue2';

// Ajuste o target do backend do Laravel (ex.: http://localhost ou http://localhost:80)
const BACKEND = process.env.BACKEND_URL || 'http://localhost';

export default defineConfig({
  plugins: [vue2()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: BACKEND,
        changeOrigin: true,
      },
    },
  },
});
