import { describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { Order } from '../../src/models/order.model.js';
import { orders, seedOrders, validOrder } from '../helpers.js';

const app = createApp();
function expectError(response, status, code) {
  expect(response.status).toBe(status);
  expect(response.headers['content-type']).toMatch(/application\/json/);
  expect(response.body).toEqual({ error: { code, message: expect.any(String) } });
  expect(response.body.error.message.trim()).not.toBe('');
}

describe('HU-05: validación y errores uniformes', () => {
  it.each(['{', 'null', '[]', '"texto"', '1', 'true'])('rechaza el cuerpo JSON inválido para crear un pedido: %s', async (body) => {
    const response = await request(app).post('/api/orders').set('Content-Type', 'application/json').send(body);
    expectError(response, 400, 'VALIDATION_ERROR');
    expect(await orders().countDocuments()).toBe(0);
  });

  it('rechaza una solicitud sin cuerpo', async () => {
    expectError(await request(app).post('/api/orders'), 400, 'VALIDATION_ERROR');
  });

  it('rechaza texto plano sin convertirlo implícitamente en un pedido', async () => {
    const response = await request(app).post('/api/orders').type('text').send(JSON.stringify(validOrder()));
    expectError(response, 400, 'VALIDATION_ERROR');
  });

  it('rechaza explícitamente status enviado como arreglo', async () => {
    const [saved] = await seedOrders([{}]);
    const response = await request(app).patch('/api/orders/' + saved._id + '/status').send({ status: [] });
    expectError(response, 400, 'VALIDATION_ERROR');
    expect((await orders().findOne({ _id: saved._id })).status).toBe('recibido');
  });

  it('normaliza a 400 un charset JSON no admitido', async () => {
    const response = await request(app).post('/api/orders').set('Content-Type', 'application/json; charset=iso-8859-1').send(JSON.stringify(validOrder()));
    expectError(response, 400, 'VALIDATION_ERROR');
  });

  it('normaliza a 400 una codificación de cuerpo no admitida', async () => {
    const response = await request(app).post('/api/orders').set('Content-Type', 'application/json')
      .set('Content-Encoding', 'desconocida').send(JSON.stringify(validOrder()));
    expectError(response, 400, 'VALIDATION_ERROR');
  });

  it('normaliza a 400 una URL con codificación inválida', async () => {
    const response = await request(app).patch('/api/orders/%E0%A4%A/status').send({ status: 'en preparación' });
    expectError(response, 400, 'VALIDATION_ERROR');
  });

  it.each(['gzip', 'deflate'])('rechaza un cuerpo %s dañado con 400 uniforme', async (encoding) => {
    const response = await request(app).post('/api/orders').set('Content-Type', 'application/json')
      .set('Content-Encoding', encoding).send(JSON.stringify(validOrder()));
    expectError(response, 400, 'VALIDATION_ERROR');
    expect(await orders().countDocuments()).toBe(0);
  });

  it('devuelve un 404 uniforme en rutas inexistentes', async () => {
    expectError(await request(app).get('/api/desconocida'), 404, 'ROUTE_NOT_FOUND');
  });

  it.each(['crear', 'listar', 'pendientes', 'actualizar'])('oculta detalles de un fallo interno al %s, incluso si el error incluye status y code', async (operation) => {
    const failure = new Error('MARCADOR_INTERNO_DE_PRUEBA');
    failure.stack = 'TRAZA_INTERNA_DE_PRUEBA';
    failure.status = 400;
    failure.code = 'CODIGO_INTERNO';
    let response;
    if (operation === 'crear') {
      vi.spyOn(Order, 'create').mockRejectedValueOnce(failure);
      response = await request(app).post('/api/orders').send(validOrder());
      expect(await orders().countDocuments()).toBe(0);
    } else if (operation === 'actualizar') {
      vi.spyOn(Order, 'findOneAndUpdate').mockRejectedValueOnce(failure);
      response = await request(app).patch('/api/orders/ffffffffffffffffffffffff/status').send({ status: 'en preparación' });
    } else {
      vi.spyOn(Order, 'find').mockImplementationOnce(() => { throw failure; });
      response = await request(app).get(operation === 'listar' ? '/api/orders' : '/api/orders/pending');
    }
    expectError(response, 500, 'INTERNAL_ERROR');
    expect(response.body.error.message).toBe('Ocurrió un error interno del servidor.');
    expect(response.text).not.toContain('MARCADOR_INTERNO');
    expect(response.text).not.toContain('TRAZA_INTERNA');
    expect(response.text).not.toContain('CODIGO_INTERNO');
  });

  it('mantiene CORS en errores 500 para que el frontend pueda leer el mensaje', async () => {
    vi.spyOn(Order, 'find').mockImplementationOnce(() => { throw new Error('DETALLE_PRIVADO'); });
    const origin = 'http://localhost:5173';
    const response = await request(createApp({ corsOrigin: origin })).get('/api/orders').set('Origin', origin);
    expectError(response, 500, 'INTERNAL_ERROR');
    expect(response.headers['access-control-allow-origin']).toBe(origin);
    expect(response.text).not.toContain('DETALLE_PRIVADO');
  });
});
