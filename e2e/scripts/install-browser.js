import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const result = spawnSync(process.execPath, [resolve(root, 'node_modules/@playwright/test/cli.js'), 'install', 'chromium'], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, PLAYWRIGHT_BROWSERS_PATH: resolve(root, 'node_modules/.cache/ms-playwright') },
});
if (result.error) console.error(result.error.message);
process.exitCode = result.status ?? 1;
