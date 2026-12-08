import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import * as database from '../../src/config/db.js';
import { Order } from '../../src/models/order.model.js';
import { testDatabaseUri } from '../setup.js';

const origin = 'https://frontend.example';
const privateMarker = 'DATO_PRIVADO_FICTICIO';
let vercelApp;
let output;

beforeAll(async () => {
  vi.stubEnv('CORS_ORIGIN', origin);
  vercelApp = (await import('../../app.js')).default;
});
beforeEach(() => {
  vi.stubEnv('CORS_ORIGIN', origin);
  vi.stubEnv('MONGODB_URI', testDatabaseUri());
  vi.stubEnv('PORT', '3000');
  output = vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

function expectGeneric(response) {
  expect(response.status).toBe(500);
  expect(response.body).toEqual({ error: { code: 'INTERNAL_ERROR', message: 'Ocurrió un error interno del servidor.' } });
  expect(response.text).not.toContain(privateMarker);
}

function logged() {
  expect(output).toHaveBeenCalledTimes(1);
  expect(output.mock.calls[0]).toHaveLength(1);
  expect(typeof output.mock.calls[0][0]).toBe('string');
  return JSON.parse(output.mock.calls[0][0]);
}

describe('Diagnóstico seguro del error 500', () => {
  it.each([
    ['MONGODB_URI', '', 'MISSING_MONGODB_URI'],
    ['PORT', 'fuera-de-rango', 'INVALID_PORT'],
    ['CORS_ORIGIN', origin + '/', 'INVALID_CORS_ORIGIN'],
  ])('identifica %s inválida sin registrar su valor', async (variable, value, reason) => {
    vi.stubEnv(variable, value);
    const connect = vi.spyOn(database, 'connectDatabase');
    const response = await request(vercelApp).get('/api/orders').set('Origin', origin);
    expectGeneric(response);
    expect(response.headers['access-control-allow-origin']).toBe(origin);
    expect(logged()).toEqual({ event: 'backend_error', stage: 'configuration', reason, type: 'Error' });
    expect(connect).not.toHaveBeenCalled();
    expect(output.mock.calls[0][0]).not.toContain(origin);
  });

  it.each([
    ['MongoParseError', undefined, 'INVALID_CONNECTION_STRING', undefined],
    ['MongoServerError', 18, 'AUTHENTICATION_FAILED', 18],
    ['MongoServerError', 13, 'ACCESS_DENIED', 13],
    ['MongoServerError', 8000, 'DATABASE_ERROR', 8000],
    ['MongooseServerSelectionError', undefined, 'SERVER_SELECTION_ERROR', undefined],
    ['MongoNetworkError', 'ENOTFOUND', 'DNS_ERROR', 'ENOTFOUND'],
    ['MongoNetworkError', 'ECONNREFUSED', 'CONNECTION_ERROR', 'ECONNREFUSED'],
    ['MongoNetworkTimeoutError', 'ETIMEDOUT', 'CONNECTION_ERROR', 'ETIMEDOUT'],
    ['MongoNetworkError', 'ERR_TLS_CERT_ALTNAME_INVALID', 'TLS_ERROR', 'ERR_TLS_CERT_ALTNAME_INVALID'],
  ])('clasifica %s / %s usando solo valores permitidos', async (name, code, reason, safeCode) => {
    const failure = new Error(privateMarker);
    failure.name = name;
    failure.code = code;
    failure.stack = privateMarker;
    vi.spyOn(database, 'connectDatabase').mockRejectedValue(failure);
    const response = await request(vercelApp).get('/api/orders').set('Origin', origin);
    expectGeneric(response);
    expect(response.headers['access-control-allow-origin']).toBe(origin);
    expect(logged()).toEqual({ event: 'backend_error', stage: 'database.connect', reason, type: name, ...(safeCode === undefined ? {} : { code: safeCode }) });
    expect(output.mock.calls[0][0]).not.toContain(privateMarker);
  });

  it('reconoce el rechazo de autenticación de Atlas sin imprimir su mensaje', async () => {
    const failure = Object.assign(new Error('bad auth : Authentication failed. ' + privateMarker), { name: 'MongoServerError', code: 8000 });
    vi.spyOn(database, 'connectDatabase').mockRejectedValue(failure);
    expectGeneric(await request(vercelApp).get('/api/orders'));
    expect(logged()).toEqual({ event: 'backend_error', stage: 'database.connect', reason: 'AUTHENTICATION_FAILED', type: 'MongoServerError', code: 8000 });
    expect(output.mock.calls[0][0]).not.toContain(privateMarker);
  });

  it('extrae un código DNS conocido de cause sin serializar la causa', async () => {
    const failure = Object.assign(new Error(privateMarker), {
      name: 'MongooseServerSelectionError',
      cause: Object.assign(new Error(privateMarker), { code: 'EAI_AGAIN', hostname: privateMarker }),
    });
    vi.spyOn(database, 'connectDatabase').mockRejectedValue(failure);
    expectGeneric(await request(vercelApp).get('/api/orders'));
    expect(logged()).toEqual({ event: 'backend_error', stage: 'database.connect', reason: 'DNS_ERROR', type: 'MongooseServerSelectionError', code: 'EAI_AGAIN' });
    expect(output.mock.calls[0][0]).not.toContain(privateMarker);
  });

  it('omite credenciales, mensaje, stack, nombres/códigos desconocidos y datos del request', async () => {
    const fakeUri = ['mongodb+srv://', 'usuario-ficticio:', privateMarker, '@cluster.invalid/base'].join('');
    const failure = Object.assign(new Error(fakeUri), { name: fakeUri, code: privateMarker, stack: fakeUri });
    failure.cause = { message: fakeUri, reason: fakeUri, cause: failure };
    vi.spyOn(database, 'connectDatabase').mockRejectedValue(failure);
    const response = await request(vercelApp).post('/api/orders').query({ token: privateMarker }).set('Authorization', 'Bearer ' + privateMarker).send({ customerName: privateMarker });
    expectGeneric(response);
    expect(logged()).toEqual({ event: 'backend_error', stage: 'database.connect', reason: 'UNEXPECTED_ERROR', type: 'UnknownError' });
    expect(output.mock.calls[0][0]).not.toContain(privateMarker);
    expect(output.mock.calls[0][0]).not.toContain('mongodb');
  });

  it('no imprime códigos numéricos desconocidos', async () => {
    const failure = Object.assign(new Error(privateMarker), { name: 'MongoServerError', code: 987654321 });
    vi.spyOn(database, 'connectDatabase').mockRejectedValue(failure);
    expectGeneric(await request(vercelApp).get('/api/orders'));
    expect(logged()).toEqual({ event: 'backend_error', stage: 'database.connect', reason: 'DATABASE_ERROR', type: 'MongoServerError' });
  });

  it('diferencia un fallo de consulta de un fallo al abrir la conexión', async () => {
    vi.spyOn(database, 'connectDatabase').mockResolvedValue(undefined);
    vi.spyOn(Order, 'find').mockImplementation(() => { throw Object.assign(new Error(privateMarker), { name: 'MongoServerError', code: 13 }); });
    expectGeneric(await request(vercelApp).get('/api/orders'));
    expect(logged()).toEqual({ event: 'backend_error', stage: 'request', reason: 'ACCESS_DENIED', type: 'MongoServerError', code: 13 });
  });

  it('registra también errores inesperados de la app local sin cambiar la respuesta', async () => {
    vi.spyOn(Order, 'find').mockImplementation(() => { throw new TypeError(privateMarker); });
    expectGeneric(await request(createApp()).get('/api/orders'));
    expect(logged()).toEqual({ event: 'backend_error', stage: 'request', reason: 'UNEXPECTED_ERROR', type: 'TypeError' });
  });

  it('no modifica el HTTP 500 aunque console.error falle', async () => {
    output.mockImplementation(() => { throw new Error('FALLO_DEL_LOGGER_FICTICIO'); });
    vi.spyOn(database, 'connectDatabase').mockRejectedValue(new Error(privateMarker));
    expectGeneric(await request(vercelApp).get('/api/orders'));
    expect(output).toHaveBeenCalledTimes(1);
  });

  it('no registra el preflight, errores esperados de entrada ni rutas inexistentes', async () => {
    const connect = vi.spyOn(database, 'connectDatabase');
    expect((await request(vercelApp).options('/api/orders').set('Origin', origin).set('Access-Control-Request-Method', 'POST')).status).toBe(204);
    expect((await request(vercelApp).post('/api/orders').set('Content-Type', 'application/json').send('{')).status).toBe(400);
    expect((await request(vercelApp).get('/ruta-inexistente')).status).toBe(404);
    expect(output).not.toHaveBeenCalled();
    expect(connect).not.toHaveBeenCalled();
  });

  it('las solicitudes exitosas no generan diagnósticos de error', async () => {
    expect((await request(vercelApp).get('/api/orders')).status).toBe(200);
    expect(output).not.toHaveBeenCalled();
  });
});
