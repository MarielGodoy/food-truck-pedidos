import { afterEach, describe, expect, it } from 'vitest';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { testDatabaseUri } from '../setup.js';
import { validOrder } from '../helpers.js';

const backend = fileURLToPath(new URL('../../', import.meta.url));
let child;
afterEach(async () => {
  if (child && child.exitCode === null && child.signalCode === null) {
    const closed = once(child, 'close');
    child.kill();
    await closed;
  }
  child = undefined;
});

async function freePort() {
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const port = server.address().port;
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  return port;
}

function launch(env) {
  child = spawn(process.execPath, ['src/server.js'], {
    cwd: backend, windowsHide: true,
    env: { ...process.env, MONGODB_URI: testDatabaseUri(), CORS_ORIGIN: '', ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  return child;
}

describe('Arranque real del servidor', () => {
  it('inicia desde variables de entorno y atiende creación y listado con MongoDB temporal', async () => {
    const port = await freePort();
    const origin = 'http://localhost:5173';
    const process = launch({ PORT: String(port), CORS_ORIGIN: origin });
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('El servidor no inició a tiempo.')), 10000);
      process.once('error', (error) => { clearTimeout(timer); reject(error); });
      process.once('exit', () => { clearTimeout(timer); reject(new Error('El servidor terminó antes de iniciar.')); });
      process.stdout.on('data', (data) => {
        if (data.toString().includes('Servidor iniciado')) { clearTimeout(timer); resolve(); }
      });
    });
    const base = 'http://127.0.0.1:' + port;
    const created = await fetch(base + '/api/orders', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify(validOrder()),
    });
    expect(created.status).toBe(201);
    expect(created.headers.get('access-control-allow-origin')).toBe(origin);
    const order = (await created.json()).data;
    const listed = await fetch(base + '/api/orders');
    expect(listed.status).toBe(200);
    expect(await listed.json()).toEqual({ data: [order] });
  });

  it('termina con código 1 y mensaje claro si falta MONGODB_URI', async () => {
    const process = launch({ MONGODB_URI: '', PORT: '3000' });
    let stderr = '';
    process.stderr.on('data', (data) => { stderr += data; });
    const [code] = await once(process, 'close');
    expect(code).toBe(1);
    expect(stderr).toContain('La variable MONGODB_URI es obligatoria.');
    expect(stderr).not.toContain(' at ');
  });
});
