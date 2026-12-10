import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { mockItemsApi } from './src/mocks/items.js';

export default defineConfig({
  plugins: [react(), mockItemsApi()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './tests/setup.js',
    css: false
  }
});
