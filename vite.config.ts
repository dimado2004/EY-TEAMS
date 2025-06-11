import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      util: 'util/',
      url: 'url/',
      buffer: 'buffer/',
    }
  },
  define: {
    'process.env': {},
    global: {},
    Buffer: ['buffer', 'Buffer']
  },
  optimizeDeps: {
    include: ['@getbrevo/brevo', 'buffer'],
    esbuildOptions: {
      define: {
        global: 'globalThis'
      }
    }
  },
  build: {
    rollupOptions: {
      external: ['util', 'url', 'buffer'],
    }
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }
});
