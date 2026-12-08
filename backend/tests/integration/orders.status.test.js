import { describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { Order } from '../../src/models/order.model.js';
import { orders, seedOrders, validOrder } from '../helpers.js';

const app = createApp();
const states = ['recibido', 'en preparación', 'listo', 'entregado'];
const allowed = [['recibido', 'en preparación'], ['en preparación', 'listo'], ['listo', 'entregado']];
const forbidden = states.flatMap((from) => states.map((to) => [from, to]))
  .filter(([from, to]) => !allowed.some(([a, b]) => from === a && to === b));
const patch = (id, body) => request(app).patch('/api/orders/' + id + '/status').send(body);

describe('HU-04: estados en orden estricto', () => {
  it.each(allowed)('permite %s → %s y persiste únicamente el cambio de estado', async (from, to) => {
    const [saved] = await seedOrders([{ status: from }]);
    const before = await orders().findOne({ _id: saved._id });
    const response = await patch(saved._id, { status: to });
    expect(response.status).toBe(200);
    expect(Object.keys(response.body)).toEqual(['data']);
    expect(response.body.data.status).toBe(to);
    expect(response.body.data.id).toBe(saved._id.toString());
    expect(await orders().findOne({ _id: saved._id })).toEqual({ ...before, status: to });
  });

  it.each(forbidden)('rechaza %s → %s sin modificar el pedido', async (from, to) => {
    const [saved] = await seedOrders([{ status: from }]);
    const before = await orders().findOne({ _id: saved._id });
    const response = await patch(saved._id, { status: to });
    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: { code: 'INVALID_TRANSITION', message: expect.any(String) } });
    expect(await orders().findOne({ _id: saved._id })).toEqual(before);
  });

  it.each(['cancelado', 'RECIBIDO', 'en_preparacion', '', ' en preparación '])('rechaza el estado desconocido %j', async (status) => {
    const [saved] = await seedOrders([{}]);
    const before = await orders().findOne({ _id: saved._id });
    const response = await patch(saved._id, { status });
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('INVALID_TRANSITION');
    expect(await orders().findOne({ _id: saved._id })).toEqual(before);
  });

  it.each([undefined, null, 5, true, [], {}])('rechaza el tipo de estado inválido %j', async (status) => {
    const [saved] = await seedOrders([{}]);
    const response = await patch(saved._id, { status });
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect((await orders().findOne({ _id: saved._id })).status).toBe('recibido');
  });

  it.each(['abc', '123', 'abcdefghijkl', 'g'.repeat(24), 'a'.repeat(23), 'a'.repeat(25)])('rechaza ID inválido %s antes de consultar MongoDB', async (id) => {
    const update = vi.spyOn(Order, 'findOneAndUpdate');
    const exists = vi.spyOn(Order, 'exists');
    const response = await patch(id, { status: 'en preparación' });
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('INVALID_ID');
    expect(update).not.toHaveBeenCalled();
    expect(exists).not.toHaveBeenCalled();
  });

  it('responde 404 para un ID válido que no existe', async () => {
    const response = await patch('ffffffffffffffffffffffff', { status: 'en preparación' });
    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: { code: 'ORDER_NOT_FOUND', message: expect.any(String) } });
  });

  it('admite identificadores hexadecimales en mayúsculas', async () => {
    const [saved] = await seedOrders([{}]);
    const response = await patch(saved._id.toString().toUpperCase(), { status: 'en preparación' });
    expect(response.status).toBe(200);
    expect(response.body.data.id).toBe(saved._id.toString());
  });

  it('ignora todos los campos distintos de status', async () => {
    const [saved] = await seedOrders([{}]);
    const before = await orders().findOne({ _id: saved._id });
    const response = await patch(saved._id, { status: 'en preparación', customerName: 'Otra persona', total: 1, items: [], createdAt: '2000-01-01', _id: 'ffffffffffffffffffffffff' });
    expect(response.status).toBe(200);
    expect(await orders().findOne({ _id: saved._id })).toEqual({ ...before, status: 'en preparación' });
  });

  it.each(allowed)('ante ocho solicitudes simultáneas %s → %s solo una actualiza', async (from, to) => {
    const [saved] = await seedOrders([{ status: from }]);
    const responses = await Promise.all(Array.from({ length: 8 }, () => patch(saved._id, { status: to })));
    expect(responses.filter((response) => response.status === 200)).toHaveLength(1);
    expect(responses.filter((response) => response.status === 400)).toHaveLength(7);
    for (const response of responses.filter((entry) => entry.status === 400)) {
      expect(response.body.error.code).toBe('INVALID_TRANSITION');
    }
    expect((await orders().findOne({ _id: saved._id })).status).toBe(to);
  });

  it('las solicitudes simultáneas no pueden saltar desde recibido a listo o entregado', async () => {
    const [saved] = await seedOrders([{}]);
    const responses = await Promise.all(['listo', 'entregado'].map((status) => patch(saved._id, { status })));
    expect(responses.map((response) => response.status)).toEqual([400, 400]);
    expect((await orders().findOne({ _id: saved._id })).status).toBe('recibido');
  });

  it('estados distintos concurrentes solo avanzan formando un prefijo válido de la secuencia', async () => {
    const [saved] = await seedOrders([{}]);
    const responses = await Promise.all(['entregado', 'listo', 'en preparación'].map((status) => patch(saved._id, { status })));
    expect(responses.every((response) => [200, 400].includes(response.status))).toBe(true);
    const succeeded = responses.filter((response) => response.status === 200).map((response) => response.body.data.status);
    expect(succeeded.length).toBeGreaterThanOrEqual(1);
    expect(succeeded.sort()).toEqual(states.slice(1, succeeded.length + 1).sort());
    expect((await orders().findOne({ _id: saved._id })).status).toBe(states[succeeded.length]);
  });

  it('persiste la secuencia completa y deja de listar el pedido entre los pendientes al entregarlo', async () => {
    const created = await request(app).post('/api/orders').send(validOrder());
    expect(created.status).toBe(201);
    const id = created.body.data.id;
    for (const status of states.slice(1)) {
      const response = await patch(id, { status });
      expect(response.status).toBe(200);
      const listed = await request(createApp()).get('/api/orders');
      expect(listed.body.data[0].status).toBe(status);
    }
    const pending = await request(app).get('/api/orders/pending');
    expect(pending.status).toBe(200);
    expect(pending.body).toEqual({ data: [] });
  });
});
