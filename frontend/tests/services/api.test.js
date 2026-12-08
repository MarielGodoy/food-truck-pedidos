import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createOrder, listOrders, updateOrderStatus } from '../../src/services/api.js';
import { order } from '../fixtures/orders.js';

const base = location.origin + '/backend';
const response = (data, status = 200) => ({ ok: status < 400, status, json: vi.fn().mockResolvedValue(data) });

beforeEach(() => {
  vi.stubEnv('VITE_API_URL', base + '/');
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({ data: [order] })));
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe('Servicio de pedidos: contrato HTTP', () => {
  it.each([['all', '/api/orders'], ['pending', '/api/orders/pending']])('consulta la vista %s sin duplicar barras', async (view, path) => {
    expect(await listOrders(view)).toEqual([order]);
    expect(fetch).toHaveBeenCalledWith(base + path, expect.objectContaining({ method: 'GET' }));
  });

  it('transmite AbortSignal para cancelar consultas obsoletas', async () => {
    const controller = new AbortController();
    await listOrders('all', { signal: controller.signal });
    expect(fetch).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({ signal: controller.signal }));
  });

  it('crea con JSON y devuelve el pedido confirmado', async () => {
    const input = { customerName: 'Ana', items: order.items };
    fetch.mockResolvedValue(response({ data: order }, 201));
    expect(await createOrder(input)).toEqual(order);
    expect(fetch).toHaveBeenCalledWith(base + '/api/orders', expect.objectContaining({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) }));
  });

  it('envía exactamente el siguiente estado', async () => {
    fetch.mockResolvedValue(response({ data: { ...order, status: 'en preparación' } }));
    expect((await updateOrderStatus(order.id, 'en preparación')).status).toBe('en preparación');
    expect(fetch).toHaveBeenCalledWith(base + '/api/orders/' + order.id + '/status', expect.objectContaining({ method: 'PATCH', body: JSON.stringify({ status: 'en preparación' }) }));
  });

  it.each([[400, 'UNSAFE_TOTAL'], [404, 'ORDER_NOT_FOUND'], [500, 'INTERNAL_ERROR']])('conserva mensaje, código y HTTP %s del backend', async (status, code) => {
    fetch.mockResolvedValue(response({ error: { code, message: 'Mensaje exacto del servidor.' } }, status));
    await expect(listOrders('all')).rejects.toMatchObject({ message: 'Mensaje exacto del servidor.', code, status });
  });

  it('presenta un error legible cuando falla la red', async () => {
    fetch.mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(listOrders('all')).rejects.toThrow('No pudimos conectar con el servicio de pedidos. Intentá nuevamente.');
  });

  it('preserva las cancelaciones sin convertirlas en fallos de red', async () => {
    const cancellation = new DOMException('Cancelada', 'AbortError');
    fetch.mockRejectedValue(cancellation);
    await expect(listOrders('all')).rejects.toBe(cancellation);
  });

  it('maneja una respuesta no JSON', async () => {
    fetch.mockResolvedValue({ ok: true, status: 200, json: () => Promise.reject(new SyntaxError()) });
    await expect(listOrders('all')).rejects.toThrow('El servicio devolvió una respuesta que no pudimos interpretar.');
  });

  it('rechaza una respuesta exitosa sin data', async () => {
    fetch.mockResolvedValue(response({}));
    await expect(listOrders('all')).rejects.toThrow('El servicio devolvió una respuesta que no pudimos interpretar.');
  });

  it('rechaza un listado que no sea un arreglo', async () => {
    fetch.mockResolvedValue(response({ data: {} }));
    await expect(listOrders('all')).rejects.toThrow('El servicio devolvió una respuesta que no pudimos interpretar.');
  });

  it.each(['', 'sin-esquema'])('no envía solicitudes sin una base válida: %s', async (value) => {
    vi.stubEnv('VITE_API_URL', value);
    await expect(listOrders('all')).rejects.toThrow('No se configuró correctamente la conexión con el servicio de pedidos.');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('rechaza credenciales embebidas en la configuración pública', async () => {
    const configured = new URL(base);
    configured.username = 'usuario-ficticio';
    vi.stubEnv('VITE_API_URL', configured.href);
    await expect(listOrders('all')).rejects.toThrow('No se configuró correctamente la conexión con el servicio de pedidos.');
    expect(fetch).not.toHaveBeenCalled();
  });
});
