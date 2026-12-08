import { test as base, expect } from '@playwright/test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createServer } from 'node:net';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const root = fileURLToPath(new URL('../../', import.meta.url));

async function availablePort(host) {
  const server = createServer();
  server.listen(0, host);
  await once(server, 'listening');
  const port = server.address().port;
  await new Promise((done, fail) => server.close(error => error ? fail(error) : done()));
  return port;
}

async function ready(url, child) {
  for (let attempt = 0; attempt < 150; attempt++) {
    if (child.exitCode !== null) throw new Error('El servidor de prueba terminó antes de estar listo.');
    try { if ((await fetch(url, { signal: AbortSignal.timeout(1000) })).ok) return; } catch { /* Esperar el arranque real. */ }
    await delay(100);
  }
  throw new Error('El servidor de prueba no estuvo disponible a tiempo.');
}

async function stop(child) {
  if (!child || child.exitCode !== null) return;
  const ended = once(child, 'exit');
  child.kill();
  await ended;
}

export const test = base.extend({
  app: [async ({}, use) => {
    const host = process.env.E2E_HOST || '127.0.0.1';
    if (!['127.0.0.1', 'localhost', '::1'].includes(host)) throw new Error('E2E_HOST debe ser un host de loopback.');
    const urlHost = host.includes(':') ? '[' + host + ']' : host;
    let mongo;
    let api;
    let frontend;
    try {
      mongo = await MongoMemoryServer.create({ instance: { launchTimeout: 30000 } });
      const apiPort = await availablePort(host);
      const frontendPort = await availablePort(host);
      const apiUrl = new URL('http://' + urlHost + ':' + apiPort).origin;
      const frontendUrl = new URL('http://' + urlHost + ':' + frontendPort).origin;
      api = spawn(process.execPath, [resolve(root, 'backend/src/server.js')], {
        cwd: resolve(root, 'backend'),
        env: { ...process.env, MONGODB_URI: mongo.getUri('food_truck_e2e'), PORT: String(apiPort), CORS_ORIGIN: frontendUrl },
        stdio: ['ignore', 'ignore', 'pipe'],
        windowsHide: true,
      });
      api.stderr.on('data', data => process.stderr.write(data));
      await ready(apiUrl + '/api/orders', api);
      frontend = spawn(process.execPath, [resolve(root, 'frontend/node_modules/vite/bin/vite.js'), '--host', host, '--port', String(frontendPort), '--strictPort'], {
        cwd: resolve(root, 'frontend'), env: { ...process.env, VITE_API_URL: apiUrl }, stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true,
      });
      frontend.stderr.on('data', data => process.stderr.write(data));
      await ready(frontendUrl, frontend);
      await use({ apiUrl, frontendUrl });
    } finally {
      await stop(frontend);
      await stop(api);
      await mongo?.stop();
    }
  }, { auto: true, timeout: 120000 }],
});

export { expect };

export async function createOrder(request, app, customerName, items = [{ name: 'Hamburguesa', quantity: 2, unitPrice: 1500.25 }]) {
  const result = await request.post(app.apiUrl + '/api/orders', { data: { customerName, items } });
  expect(result.status()).toBe(201);
  return (await result.json()).data;
}
