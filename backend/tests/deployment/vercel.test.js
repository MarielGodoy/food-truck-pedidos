import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import express from 'express';
import * as database from '../../src/config/db.js';
import { Order } from '../../src/models/order.model.js';
import { testDatabaseUri } from '../setup.js';
import { validOrder } from '../helpers.js';

const origin = 'https://frontend.example';
let app;

beforeAll(async () => {
  vi.stubEnv('CORS_ORIGIN', origin);
  const listen = vi.spyOn(express.application, 'listen');
  app = (await import('../../app.js')).default;
  expect(listen).not.toHaveBeenCalled();
});
beforeEach(() => { vi.stubEnv('MONGODB_URI', testDatabaseUri()); });
afterEach(() => vi.restoreAllMocks());
afterAll(() => vi.unstubAllEnvs());

describe('Despliegue: entrada Express de Vercel', () => {
  it('exporta una aplicación HTTP sin abrir un puerto durante la importación', () => {
    expect(typeof app).toBe('function');
    expect(typeof app.use).toBe('function');
    expect(typeof app.listen).toBe('function');
  });

  it('espera la conexión antes de consultar pedidos', async () => {
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    const connect = vi.spyOn(database, 'connectDatabase').mockReturnValue(gate);
    const find = vi.spyOn(Order, 'find');
    const pending = request(app).get('/api/orders').then(response => response);
    try {
      await vi.waitFor(() => expect(connect).toHaveBeenCalledWith(testDatabaseUri()));
      expect(find).not.toHaveBeenCalled();
    } finally { release(); }
    expect((await pending).status).toBe(200);
    expect(find).toHaveBeenCalledTimes(1);
  });

  it('recibe la URI exclusivamente del entorno al atender cada solicitud', async () => {
    const connect = vi.spyOn(database, 'connectDatabase').mockResolvedValue(undefined);
    expect((await request(app).get('/api/orders')).status).toBe(200);
    expect(connect).toHaveBeenCalledWith(testDatabaseUri());
  });

  it('normaliza fallos de conexión, conserva CORS y permite recuperarse en la siguiente solicitud', async () => {
    const connect = vi.spyOn(database, 'connectDatabase').mockRejectedValueOnce(new Error('DETALLE_PRIVADO_DE_CONEXION')).mockResolvedValue(undefined);
    const response = await request(app).get('/api/orders').set('Origin', origin);
    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: { code: 'INTERNAL_ERROR', message: 'Ocurrió un error interno del servidor.' } });
    expect(response.headers['access-control-allow-origin']).toBe(origin);
    expect(response.headers['x-powered-by']).toBeUndefined();
    expect(response.text).not.toContain('DETALLE_PRIVADO');
    expect((await request(app).get('/api/orders')).status).toBe(200);
    expect(connect).toHaveBeenCalledTimes(2);
  });

  it('responde JSON seguro si falta la URI, sin intentar conectar', async () => {
    vi.stubEnv('MONGODB_URI', '');
    const connect = vi.spyOn(database, 'connectDatabase');
    const response = await request(app).get('/api/orders').set('Origin', origin);
    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: { code: 'INTERNAL_ERROR', message: 'Ocurrió un error interno del servidor.' } });
    expect(response.headers['access-control-allow-origin']).toBe(origin);
    expect(connect).not.toHaveBeenCalled();
  });

  it('atiende el preflight aunque la base de datos no esté disponible', async () => {
    const connect = vi.spyOn(database, 'connectDatabase').mockRejectedValue(new Error('BASE_NO_DISPONIBLE'));
    const response = await request(app).options('/api/orders').set('Origin', origin).set('Access-Control-Request-Method', 'POST').set('Access-Control-Request-Headers', 'Content-Type');
    expect(response.status).toBe(204);
    expect(response.headers['access-control-allow-origin']).toBe(origin);
    expect(connect).not.toHaveBeenCalled();
  });

  it('conserva los errores de JSON mal formado antes de acceder a MongoDB', async () => {
    const connect = vi.spyOn(database, 'connectDatabase');
    const response = await request(app).post('/api/orders').set('Origin', origin).set('Content-Type', 'application/json').send('{');
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.headers['access-control-allow-origin']).toBe(origin);
    expect(connect).not.toHaveBeenCalled();
  });

  it('conserva los cuatro endpoints y la persistencia usando la base temporal real', async () => {
    const connect = vi.spyOn(database, 'connectDatabase');
    const created = await request(app).post('/api/orders').send(validOrder());
    expect(created.status).toBe(201);
    const order = created.body.data;
    expect((await request(app).get('/api/orders')).body.data).toEqual([order]);
    expect((await request(app).get('/api/orders/pending')).body.data).toEqual([order]);
    for (const status of ['en preparación', 'listo', 'entregado']) {
      const updated = await request(app).patch('/api/orders/' + order.id + '/status').send({ status });
      expect(updated.status).toBe(200);
      expect(updated.body.data.status).toBe(status);
    }
    expect((await request(app).get('/api/orders/pending')).body.data).toEqual([]);
    expect((await request(app).get('/api/orders')).body.data).toEqual([{ ...order, status: 'entregado' }]);
    expect(connect).toHaveBeenCalledTimes(8);
  });

  it('mantiene el 404 JSON de la raíz sin abrir una conexión', async () => {
    const connect = vi.spyOn(database, 'connectDatabase');
    const response = await request(app).get('/');
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('ROUTE_NOT_FOUND');
    expect(connect).not.toHaveBeenCalled();
  });
});
