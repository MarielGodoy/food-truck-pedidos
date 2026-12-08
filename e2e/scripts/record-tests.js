import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const [destination, ...filters] = process.argv.slice(2);
if (!destination) throw new Error('Indicá una ruta nueva para la evidencia.');
const target = resolve(root, destination);
if (existsSync(target)) throw new Error('La evidencia ya existe; elegí otro nombre.');
const hashes = readdirSync(resolve(root, 'tests')).filter(name => name.endsWith('.spec.js')).map(name => name + ': ' + createHash('sha256').update(readFileSync(resolve(root, 'tests', name))).digest('hex'));
const started = new Date().toISOString();
const result = spawnSync(process.execPath, [resolve(root, 'scripts/run-tests.js'), '--reporter=line', ...filters], { cwd: root, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' }, maxBuffer: 32 * 1024 * 1024 });
const report = ['Inicio UTC: ' + started, 'Fin UTC: ' + new Date().toISOString(), 'Comando: node scripts/run-tests.js --reporter=line ' + filters.join(' '), 'Código de salida: ' + (result.status ?? 1), 'SHA-256 de las pruebas:', ...hashes, '\nSTDOUT:\n' + (result.stdout ?? ''), '\nSTDERR:\n' + (result.stderr ?? ''), result.error?.message ?? ''].join('\n');
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, report, { encoding: 'utf8', flag: 'wx' });
process.stdout.write(report);
process.exitCode = result.status ?? 1;
