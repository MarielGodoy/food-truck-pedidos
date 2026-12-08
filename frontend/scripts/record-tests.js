import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';

const root = fileURLToPath(new URL('../', import.meta.url));
const [destination, ...filters] = process.argv.slice(2);
if (!destination) throw new Error('Indicá una ruta nueva para la evidencia.');
const target = resolve(root, destination);
if (existsSync(target)) throw new Error('La evidencia ya existe; elegí otro nombre.');
const fingerprints = [];
function inspect(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) inspect(path);
    else if (/\.test\.(js|jsx)$/.test(entry.name)) fingerprints.push(relative(root, path) + ': ' + createHash('sha256').update(readFileSync(path)).digest('hex'));
  }
}
inspect(resolve(root, 'tests'));
const args = [resolve(root, 'node_modules/vitest/vitest.mjs'), 'run', '--reporter=verbose', ...filters];
const started = new Date().toISOString();
const result = spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' }, maxBuffer: 32 * 1024 * 1024 });
const report = ['Inicio UTC: ' + started, 'Fin UTC: ' + new Date().toISOString(), 'Comando: node node_modules/vitest/vitest.mjs run --reporter=verbose ' + filters.join(' '), 'Código de salida: ' + (result.status ?? 1), 'SHA-256 de las pruebas:', ...fingerprints, '\nSTDOUT:\n' + (result.stdout ?? ''), '\nSTDERR:\n' + (result.stderr ?? ''), result.error?.message ?? ''].join('\n');
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, report, { encoding: 'utf8', flag: 'wx' });
process.stdout.write(report);
process.exitCode = result.status ?? 1;
