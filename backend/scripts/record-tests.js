import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const backend = fileURLToPath(new URL('../', import.meta.url));
const [destination, ...filters] = process.argv.slice(2);
if (!destination) throw new Error('Indicá el archivo de evidencia y, opcionalmente, los filtros de Vitest.');
const target = resolve(backend, destination);
if (existsSync(target)) throw new Error('La evidencia ya existe; elegí otro archivo para conservarla.');
const startedAt = new Date().toISOString();
const runner = resolve(backend, 'node_modules/vitest/vitest.mjs');
const args = [runner, 'run', '--reporter=verbose', ...filters];
const result = spawnSync(process.execPath, args, {
  cwd: backend,
  encoding: 'utf8',
  env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' },
  maxBuffer: 32 * 1024 * 1024,
});
const code = result.status ?? 1;
const report = [
  'Inicio UTC: ' + startedAt,
  'Fin UTC: ' + new Date().toISOString(),
  'Comando: node node_modules/vitest/vitest.mjs run --reporter=verbose ' + filters.join(' '),
  'Código de salida: ' + code,
  'Señal: ' + (result.signal ?? 'ninguna'),
  '\nSTDOUT:\n' + (result.stdout ?? ''),
  '\nSTDERR:\n' + (result.stderr ?? ''),
  result.error ? '\nError del ejecutor: ' + result.error.message : '',
].join('\n');
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, report, { encoding: 'utf8', flag: 'wx' });
process.stdout.write(report);
process.exitCode = code;
