import { describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { seedOrders } from '../helpers.js';

const app = createApp();
describe('HU-03: listar pedidos pendientes', () => {
  it('responde 200 con arreglo vacío si no existen pedidos', async () => {
    const response = await request(app).get('/api/orders/pending');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: [] });
  });

  it('incluye recibido, en preparación y listo y excluye entregado', async () => {
    await seedOrders(['recibido', 'en preparación', 'listo', 'entregado'].map((status) => ({ status })));
    const response = await request(app).get('/api/orders/pending');
    expect(response.status).toBe(200);
    expect(Object.keys(response.body)).toEqual(['data']);
    expect(response.body.data.map((order) => order.status)).toEqual(['recibido', 'en preparación', 'listo']);
    for (const order of response.body.data) {
      expect(order).toEqual({
        id: expect.stringMatching(/^[a-f0-9]{24}$/), customerName: 'Ana',
        items: [{ name: 'Hamburguesa', quantity: 2, unitPrice: 1500.25 }],
        total: 3000.5, status: expect.any(String), createdAt: '2026-01-01T12:00:00.000Z',
      });
    }
  });

  it('responde con arreglo vacío cuando todos están entregados', async () => {
    await seedOrders([{ status: 'entregado' }, { status: 'entregado' }]);
    const response = await request(app).get('/api/orders/pending');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: [] });
  });

  it('ordena cronológicamente sin agrupar por estado', async () => {
    await seedOrders([
      { customerName: 'Tercero', status: 'recibido', createdAt: new Date('2026-01-03') },
      { customerName: 'Segundo', status: 'en preparación', createdAt: new Date('2026-01-02') },
      { customerName: 'Primero', status: 'listo', createdAt: new Date('2026-01-01') },
      { customerName: 'Entregado', status: 'entregado', createdAt: new Date('2025-12-31') },
    ]);
    const response = await request(app).get('/api/orders/pending');
    expect(response.status).toBe(200);
    expect(response.body.data.map((order) => order.customerName)).toEqual(['Primero', 'Segundo', 'Tercero']);
  });

  it('desempata fechas iguales por identificador', async () => {
    await seedOrders([
      { _id: new mongoose.Types.ObjectId('000000000000000000000002'), customerName: 'Segundo' },
      { _id: new mongoose.Types.ObjectId('000000000000000000000001'), customerName: 'Primero' },
    ]);
    const response = await request(app).get('/api/orders/pending');
    expect(response.status).toBe(200);
    expect(response.body.data.map((order) => order.customerName)).toEqual(['Primero', 'Segundo']);
  });
});
