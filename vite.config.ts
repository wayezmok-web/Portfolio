import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base lets the same build work at a username.github.io/repo path.
export default defineConfig({
  base: './',
  plugins: [react()],
});
