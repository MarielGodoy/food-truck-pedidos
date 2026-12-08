import { describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { seedOrders, validOrder } from '../helpers.js';

const app = createApp();
describe('HU-02: listar todos los pedidos', () => {
  it('responde 200 con un arreglo vacío cuando no hay pedidos', async () => {
    const response = await request(app).get('/api/orders');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: [] });
  });

  it('devuelve todos los estados con cliente, ítems, total numérico y fecha', async () => {
    await seedOrders(['recibido', 'en preparación', 'listo', 'entregado'].map((status) => ({ status })));
    const response = await request(app).get('/api/orders');
    expect(response.status).toBe(200);
    expect(Object.keys(response.body)).toEqual(['data']);
    expect(response.body.data.map((order) => order.status)).toEqual(['recibido', 'en preparación', 'listo', 'entregado']);
    for (const order of response.body.data) {
      expect(Object.keys(order).sort()).toEqual(['id', 'customerName', 'items', 'total', 'status', 'createdAt'].sort());
      expect(order.id).toMatch(/^[a-f0-9]{24}$/);
      expect(order.customerName).toBe('Ana');
      expect(order.items).toEqual(validOrder().items);
      expect(order.total).toBe(3000.5);
      expect(typeof order.total).toBe('number');
      expect(order.createdAt).toBe('2026-01-01T12:00:00.000Z');
    }
  });

  it('ordena por fecha ascendente aunque la inserción haya ocurrido en otro orden', async () => {
    await seedOrders([
      { customerName: 'Último', createdAt: new Date('2026-01-03') },
      { customerName: 'Primero', createdAt: new Date('2026-01-01') },
      { customerName: 'Segundo', createdAt: new Date('2026-01-02') },
    ]);
    const response = await request(app).get('/api/orders');
    expect(response.status).toBe(200);
    expect(response.body.data.map((order) => order.customerName)).toEqual(['Primero', 'Segundo', 'Último']);
  });

  it('desempata fechas iguales por identificador ascendente', async () => {
    await seedOrders([
      { _id: new mongoose.Types.ObjectId('000000000000000000000002'), customerName: 'Segundo' },
      { _id: new mongoose.Types.ObjectId('000000000000000000000001'), customerName: 'Primero' },
    ]);
    const response = await request(app).get('/api/orders');
    expect(response.status).toBe(200);
    expect(response.body.data.map((order) => order.customerName)).toEqual(['Primero', 'Segundo']);
  });

  it('recupera un pedido creado desde una nueva instancia HTTP usando la misma base', async () => {
    const created = await request(app).post('/api/orders').send(validOrder());
    expect(created.status).toBe(201);
    const response = await request(createApp()).get('/api/orders');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: [created.body.data] });
  });
});
