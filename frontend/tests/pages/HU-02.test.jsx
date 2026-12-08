import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import OrdersPage from '../../src/pages/OrdersPage.jsx';
import { listOrders } from '../../src/services/api.js';
import { order, deferred } from '../fixtures/orders.js';

vi.mock('../../src/services/api.js', () => ({ listOrders: vi.fn(), createOrder: vi.fn(), updateOrderStatus: vi.fn() }));
beforeEach(() => listOrders.mockReset());
async function openAll() {
  render(<OrdersPage />);
  await userEvent.click(screen.getByRole('button', { name: 'Todos los pedidos', exact: true }));
}

describe('HU-02 · Todos los pedidos', () => {
  it('muestra cliente, ítems, cantidades, precios, total, estado y fecha', async () => {
    listOrders.mockResolvedValue([order]);
    await openAll();
    const card = await screen.findByRole('article', { name: 'Pedido de Ana' });
    expect(within(card).getByRole('heading', { name: 'Ana' })).toBeVisible();
    expect(within(card).getByText('Hamburguesa')).toBeVisible();
    expect(within(card).getByText('2 ×')).toBeVisible();
    expect(within(card).getByText(/1\.500,25/)).toBeVisible();
    expect(within(card).getByText(/3\.000,50/)).toBeVisible();
    expect(within(card).getByText('Recibido', { exact: true })).toBeVisible();
    expect(within(card).getByText(/7\/12\/2026/)).toHaveAttribute('dateTime', order.createdAt);
  });

  it('muestra un indicador de carga mientras espera la respuesta', async () => {
    const pending = deferred();
    listOrders.mockReturnValue(pending.promise);
    await openAll();
    expect(screen.getByRole('status')).toHaveTextContent('Cargando pedidos');
    pending.resolve([]);
    expect(await screen.findByText('Todavía no hay pedidos')).toBeVisible();
  });

  it('muestra un mensaje cuando la lista está vacía', async () => {
    listOrders.mockResolvedValue([]);
    await openAll();
    expect(await screen.findByText('Todavía no hay pedidos')).toBeVisible();
  });

  it('muestra el mensaje de error de la API y permite reintentar', async () => {
    listOrders.mockRejectedValue(new Error('No se pudo consultar la cocina.'));
    await openAll();
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo consultar la cocina.');
    listOrders.mockResolvedValue([order]);
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('article', { name: 'Pedido de Ana' })).toBeVisible();
  });

  it('conserva el orden y representa también pedidos entregados', async () => {
    listOrders.mockResolvedValue([order, { ...order, id: '507f1f77bcf86cd799439012', customerName: 'Luis', status: 'entregado' }]);
    await openAll();
    const cards = await screen.findAllByRole('article');
    expect(cards.map(card => within(card).getByRole('heading', { level: 3 }).textContent)).toEqual(['Ana', 'Luis']);
    expect(within(cards[1]).getByText('Entregado', { exact: true })).toBeVisible();
  });

  it('conserva más de dos decimales al mostrar importes del servidor', async () => {
    listOrders.mockResolvedValue([{ ...order, items: [{ name: 'Agua', quantity: 2, unitPrice: 1.234 }], total: 2.468 }]);
    await openAll();
    expect(await screen.findByText(/2,468/)).toBeVisible();
    expect(screen.getByText(/1,234/)).toBeVisible();
  });

  it('vuelve a consultar la API al montar nuevamente la página', async () => {
    listOrders.mockResolvedValue([order]);
    const first = render(<OrdersPage />);
    await screen.findByRole('article', { name: 'Pedido de Ana' });
    first.unmount();
    const previous = listOrders.mock.calls.length;
    render(<OrdersPage />);
    await screen.findByRole('article', { name: 'Pedido de Ana' });
    expect(listOrders.mock.calls.length).toBeGreaterThan(previous);
  });
});
