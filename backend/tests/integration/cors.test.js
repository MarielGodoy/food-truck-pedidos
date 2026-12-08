import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';

const origin = 'http://localhost:5173';
describe('Configuración transversal: CORS', () => {
  it('habilita el origen configurado y comunica Vary: Origin', async () => {
    const response = await request(createApp({ corsOrigin: origin })).get('/api/desconocida').set('Origin', origin);
    expect(response.headers['access-control-allow-origin']).toBe(origin);
    expect(response.headers.vary).toContain('Origin');
  });

  it('no habilita la lectura desde un origen diferente', async () => {
    const response = await request(createApp({ corsOrigin: origin })).get('/api/desconocida').set('Origin', 'https://otro.example');
    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('conserva el funcionamiento HTTP de solicitudes sin Origin', async () => {
    const response = await request(createApp({ corsOrigin: origin })).post('/api/orders').send({});
    expect(response.status).toBe(400);
    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('deshabilita CORS cuando no hay origen configurado', async () => {
    const response = await request(createApp()).get('/api/desconocida').set('Origin', origin);
    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });

  it.each(['POST', 'PATCH'])('resuelve el preflight JSON de %s con 204 sin cuerpo', async (method) => {
    const response = await request(createApp({ corsOrigin: origin })).options('/api/orders/000000000000000000000001/status')
      .set('Origin', origin).set('Access-Control-Request-Method', method).set('Access-Control-Request-Headers', 'content-type');
    expect(response.status).toBe(204);
    expect(response.text).toBe('');
    expect(response.headers['access-control-allow-origin']).toBe(origin);
    expect(response.headers['access-control-allow-methods']).toContain(method);
    expect(response.headers['access-control-allow-headers'].toLowerCase()).toContain('content-type');
    expect(response.headers['access-control-allow-credentials']).toBeUndefined();
  });

  it('incluye las cabeceras para el frontend también en errores de validación', async () => {
    const response = await request(createApp({ corsOrigin: origin })).post('/api/orders').set('Origin', origin).send({});
    expect(response.status).toBe(400);
    expect(response.headers['access-control-allow-origin']).toBe(origin);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('incluye cabeceras CORS en errores de JSON mal formado', async () => {
    const response = await request(createApp({ corsOrigin: origin })).post('/api/orders').set('Origin', origin)
      .set('Content-Type', 'application/json').send('{');
    expect(response.status).toBe(400);
    expect(response.headers['access-control-allow-origin']).toBe(origin);
  });
});
