import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

process.env.MONGOMS_DOWNLOAD_DIR = fileURLToPath(new URL('./node_modules/.cache/mongodb-memory-server', import.meta.url));

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
    setupFiles: ['./tests/setup.js'],
    fileParallelism: false,
    hookTimeout: 120000,
    testTimeout: 15000,
    restoreMocks: true,
  },
});
