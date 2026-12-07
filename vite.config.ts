import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Dev: /api & /sanctum diteruskan ke Laravel lokal (sama dengan frontend_web) agar
  // landing memanggil API di origin yang sama. Ganti target lewat env
  // VITE_DEV_API_TARGET bila Laravel tidak di :8000.
  server: {
    proxy: Object.fromEntries(
      ['/api', '/sanctum', '/storage'].map((p) => [
        p,
        { target: process.env.VITE_DEV_API_TARGET || 'http://127.0.0.1:8000', changeOrigin: false },
      ])
    ),
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
