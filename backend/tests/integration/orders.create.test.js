import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { orders, validOrder, withItem } from '../helpers.js';

const app = createApp();

describe('HU-01: crear pedidos', () => {
  it('responde 201, asigna identificador, estado y fecha del servidor y persiste el pedido', async () => {
    const before = Date.now();
    const response = await request(app).post('/api/orders').send(validOrder());
    expect(response.status).toBe(201);
    expect(Object.keys(response.body)).toEqual(['data']);
    const order = response.body.data;
    expect(Object.keys(order).sort()).toEqual(['id', 'customerName', 'items', 'total', 'status', 'createdAt'].sort());
    expect(order.id).toMatch(/^[a-f0-9]{24}$/);
    expect(order.customerName).toBe('Ana');
    expect(order.items).toEqual(validOrder().items);
    expect(order.status).toBe('recibido');
    expect(order.total).toBe(3000.5);
    expect(Date.parse(order.createdAt)).toBeGreaterThanOrEqual(before);
    expect(Date.parse(order.createdAt)).toBeLessThanOrEqual(Date.now());
    const saved = await orders().findOne({ customerName: 'Ana' });
    expect(saved._id.toString()).toBe(order.id);
    expect(saved.total).toBe(3000.5);
    expect(typeof saved.total).toBe('number');
    expect(saved.status).toBe('recibido');
    expect(saved.createdAt.toISOString()).toBe(order.createdAt);
  });

  it.each([
    ['sumas decimales', [{ name: 'A', quantity: 1, unitPrice: 0.1 }, { name: 'B', quantity: 1, unitPrice: 0.2 }], 0.3],
    ['cantidades múltiples', [{ name: 'A', quantity: 3, unitPrice: 0.1 }], 0.3],
    ['precio cero', [{ name: 'A', quantity: 5, unitPrice: 0 }], 0],
    ['más de dos decimales', [{ name: 'A', quantity: 2, unitPrice: 1.234 }], 2.468],
    ['notación exponencial', [{ name: 'A', quantity: 3, unitPrice: 1e-7 }], 3e-7],
    ['máximo entero seguro', [{ name: 'A', quantity: 1, unitPrice: Number.MAX_SAFE_INTEGER }], Number.MAX_SAFE_INTEGER],
  ])('calcula correctamente %s y devuelve un número', async (_name, items, total) => {
    const response = await request(app).post('/api/orders').send({ customerName: 'Ana', items });
    expect(response.status).toBe(201);
    expect(response.body.data.total).toBe(total);
    expect(typeof response.body.data.total).toBe('number');
  });

  it('admite ítems repetidos sin fusionarlos', async () => {
    const item = { name: 'Agua', quantity: 1, unitPrice: 10 };
    const response = await request(app).post('/api/orders').send({ customerName: 'Ana', items: [item, item] });
    expect(response.status).toBe(201);
    expect(response.body.data.items).toEqual([item, item]);
    expect(response.body.data.total).toBe(20);
  });

  it.each([999999, 'incorrecto', null, { value: 1 }])('ignora el total enviado por el cliente: %j', async (total) => {
    const response = await request(app).post('/api/orders').send({ ...validOrder(), total });
    expect(response.status).toBe(201);
    expect(response.body.data.total).toBe(3000.5);
  });

  it('ignora identificadores, estado, fecha y propiedades ajenas incluso dentro de los ítems', async () => {
    const reservedId = '000000000000000000000001';
    const response = await request(app).post('/api/orders').send({
      ...validOrder(), id: reservedId, _id: reservedId, status: 'entregado', createdAt: '2000-01-01', extra: 'ignorar',
      items: [{ ...validOrder().items[0], _id: reservedId, extra: 'ignorar' }],
    });
    expect(response.status).toBe(201);
    expect(response.body.data.id).not.toBe(reservedId);
    expect(response.body.data.status).toBe('recibido');
    expect(response.body.data.createdAt).not.toContain('2000-01-01');
    expect(response.body.data.items).toEqual(validOrder().items);
    const saved = await orders().findOne({ customerName: 'Ana' });
    expect(saved).not.toHaveProperty('extra');
    expect(saved.items[0]).not.toHaveProperty('extra');
    expect(saved.items[0]).not.toHaveProperty('_id');
  });

  const invalidOrders = [
    ['cliente ausente', { items: validOrder().items }],
    ...['', '   ', null, 1, true, [], {}].map((customerName) => ['cliente inválido ' + JSON.stringify(customerName), { ...validOrder(), customerName }]),
    ['ítems ausentes', { customerName: 'Ana' }],
    ...[[], null, {}, 'ítem', 1, [null], ['texto'], [[]]].map((items) => ['ítems inválidos ' + JSON.stringify(items), { ...validOrder(), items }]),
    ...[undefined, '', '  ', null, 1, true, [], {}].map((name) => ['nombre de ítem inválido ' + JSON.stringify(name), withItem({ name })]),
    ...[undefined, null, '2', true, 0, -1, 1.5, [], {}].map((quantity) => ['cantidad inválida ' + JSON.stringify(quantity), withItem({ quantity })]),
    ...[undefined, null, '10', true, -1, [], {}].map((unitPrice) => ['precio inválido ' + JSON.stringify(unitPrice), withItem({ unitPrice })]),
  ];
  it.each(invalidOrders)('rechaza %s sin persistir', async (_name, body) => {
    const response = await request(app).post('/api/orders').send(body);
    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: { code: 'VALIDATION_ERROR', message: expect.any(String) } });
    expect(response.body.error.message.trim()).not.toBe('');
    expect(await orders().countDocuments()).toBe(0);
  });

  it('rechaza un precio no finito expresado mediante desbordamiento JSON', async () => {
    const response = await request(app).post('/api/orders').set('Content-Type', 'application/json')
      .send('{"customerName":"Ana","items":[{"name":"A","quantity":1,"unitPrice":1e309}]}');
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(await orders().countDocuments()).toBe(0);
  });

  it.each([
    ['desbordamiento', [{ name: 'A', quantity: 2, unitPrice: 1e308 }]],
    ['entero fuera del rango seguro', [{ name: 'A', quantity: 1, unitPrice: Number.MAX_SAFE_INTEGER + 1 }]],
    ['pérdida decimal en la conversión', [{ name: 'A', quantity: 1, unitPrice: 0.3 }, { name: 'B', quantity: 1, unitPrice: 1e-17 }]],
  ])('rechaza un total inseguro por %s sin persistir', async (_name, items) => {
    const response = await request(app).post('/api/orders').send({ customerName: 'Ana', items });
    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: { code: 'UNSAFE_TOTAL', message: expect.any(String) } });
    expect(await orders().countDocuments()).toBe(0);
  });
});
