import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const destination = process.argv[2];
if (!destination) throw new Error('Indicá una ruta nueva para la evidencia de compilación.');
const target = resolve(root, destination);
if (existsSync(target)) throw new Error('La evidencia ya existe; elegí otro nombre.');
const started = new Date().toISOString();
const result = spawnSync(process.execPath, [resolve(root, 'node_modules/vite/bin/vite.js'), 'build'], { cwd: root, encoding: 'utf8', env: { ...process.env, FORCE_COLOR: '0' }, maxBuffer: 32 * 1024 * 1024 });
const report = ['Inicio UTC: ' + started, 'Fin UTC: ' + new Date().toISOString(), 'Comando: node node_modules/vite/bin/vite.js build', 'Código de salida: ' + (result.status ?? 1), '\nSTDOUT:\n' + (result.stdout ?? ''), '\nSTDERR:\n' + (result.stderr ?? ''), result.error?.message ?? ''].join('\n');
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, report, { encoding: 'utf8', flag: 'wx' });
process.stdout.write(report);
process.exitCode = result.status ?? 1;
