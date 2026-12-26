import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import about from './package.json' with { type: 'json' };

// Relative paths, because the app loads its files from inside the APK.
export default defineConfig({
  base: './',
  define: { VERSION: JSON.stringify(about.version) },
  plugins: [react()],
  build: { target: 'chrome110', chunkSizeWarningLimit: 2500 },
  test: { include: ['tests/**/*.test.ts'], testTimeout: 60_000 },
});
