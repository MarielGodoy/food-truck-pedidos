import { beforeEach, describe, it, expect, vi } from 'vitest';
import { act, render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import OrdersPage from '../../src/pages/OrdersPage.jsx';
import { listOrders } from '../../src/services/api.js';
import { order, deferred } from '../fixtures/orders.js';

vi.mock('../../src/services/api.js', () => ({ listOrders: vi.fn(), createOrder: vi.fn(), updateOrderStatus: vi.fn() }));
beforeEach(() => listOrders.mockReset().mockResolvedValue([]));

describe('HU-03 · Solo pendientes', () => {
  it('abre inicialmente pendientes y consulta su endpoint mediante el servicio', async () => {
    render(<OrdersPage />);
    await waitFor(() => expect(listOrders).toHaveBeenCalledWith('pending', expect.objectContaining({ signal: expect.any(AbortSignal) })));
    expect(screen.getByRole('button', { name: 'Solo pendientes', exact: true })).toHaveAttribute('aria-pressed', 'true');
    expect(await screen.findByText('No hay pedidos pendientes')).toBeVisible();
  });

  it('alterna entre las dos vistas y muestra entregados solamente en todos', async () => {
    const delivered = { ...order, id: '507f1f77bcf86cd799439012', customerName: 'Luis', status: 'entregado' };
    listOrders.mockImplementation(view => Promise.resolve(view === 'pending' ? [order] : [order, delivered]));
    const user = userEvent.setup();
    render(<OrdersPage />);
    await screen.findByRole('article', { name: 'Pedido de Ana' });
    expect(screen.queryByRole('article', { name: 'Pedido de Luis' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Todos los pedidos', exact: true }));
    expect(await screen.findByRole('article', { name: 'Pedido de Luis' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Solo pendientes', exact: true }));
    await screen.findByRole('article', { name: 'Pedido de Ana' });
    expect(screen.queryByRole('article', { name: 'Pedido de Luis' })).not.toBeInTheDocument();
  });

  it('conserva el orden por llegada entre estados diferentes', async () => {
    listOrders.mockResolvedValue([
      { ...order, status: 'listo' },
      { ...order, id: '507f1f77bcf86cd799439012', customerName: 'Beto', status: 'en preparación' },
      { ...order, id: '507f1f77bcf86cd799439013', customerName: 'Clara' },
    ]);
    render(<OrdersPage />);
    expect((await screen.findAllByRole('article')).map(card => within(card).getByRole('heading', { level: 3 }).textContent)).toEqual(['Ana', 'Beto', 'Clara']);
  });

  it('ignora una respuesta tardía de una vista anterior y cancela esa consulta', async () => {
    const old = deferred();
    listOrders.mockImplementation(view => view === 'pending' ? old.promise : Promise.resolve([{ ...order, customerName: 'Vista actual', status: 'entregado' }]));
    const user = userEvent.setup();
    render(<OrdersPage />);
    await waitFor(() => expect(listOrders).toHaveBeenCalled());
    const previousSignal = listOrders.mock.calls[0][1].signal;
    await user.click(screen.getByRole('button', { name: 'Todos los pedidos', exact: true }));
    await screen.findByRole('article', { name: 'Pedido de Vista actual' });
    await act(async () => old.resolve([order]));
    expect(previousSignal.aborted).toBe(true);
    expect(screen.queryByRole('article', { name: 'Pedido de Ana' })).not.toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Pedido de Vista actual' })).toBeVisible();
  });

  it('no deja pedidos de la vista anterior visibles durante una nueva carga', async () => {
    const pending = deferred();
    listOrders.mockImplementation(view => view === 'pending' ? Promise.resolve([order]) : pending.promise);
    const user = userEvent.setup();
    render(<OrdersPage />);
    await screen.findByRole('article', { name: 'Pedido de Ana' });
    await user.click(screen.getByRole('button', { name: 'Todos los pedidos', exact: true }));
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Cargando pedidos');
    await act(async () => pending.resolve([]));
    expect(await screen.findByText('Todavía no hay pedidos')).toBeVisible();
  });
});
