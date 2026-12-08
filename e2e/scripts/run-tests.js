import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const result = spawnSync(process.execPath, [resolve(root, 'node_modules/@playwright/test/cli.js'), 'test', ...process.argv.slice(2)], {
  cwd: root,
  stdio: 'inherit',
  env: {
    ...process.env,
    PLAYWRIGHT_BROWSERS_PATH: resolve(root, 'node_modules/.cache/ms-playwright'),
    MONGOMS_DOWNLOAD_DIR: resolve(root, 'node_modules/.cache/mongodb-memory-server'),
    MONGOMS_VERSION: process.env.MONGOMS_VERSION || '8.2.6',
  },
});
if (result.error) console.error(result.error.message);
process.exitCode = result.status ?? 1;
