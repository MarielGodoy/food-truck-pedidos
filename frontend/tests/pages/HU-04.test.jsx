import { beforeEach, describe, it, expect, vi } from 'vitest';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import OrdersPage from '../../src/pages/OrdersPage.jsx';
import { listOrders, updateOrderStatus } from '../../src/services/api.js';
import { order, deferred } from '../fixtures/orders.js';

vi.mock('../../src/services/api.js', () => ({ listOrders: vi.fn(), createOrder: vi.fn(), updateOrderStatus: vi.fn() }));
beforeEach(() => { listOrders.mockReset(); updateOrderStatus.mockReset(); });

describe('HU-04 · Avanzar estado', () => {
  it.each([
    ['recibido', 'en preparación', 'Iniciar preparación', 'En preparación'],
    ['en preparación', 'listo', 'Marcar como listo', 'Listo'],
    ['listo', 'entregado', 'Marcar como entregado', 'Entregado'],
  ])('avanza %s a %s únicamente después de la confirmación', async (initial, next, action, label) => {
    const updated = { ...order, status: next };
    listOrders.mockResolvedValueOnce([{ ...order, status: initial }]).mockImplementation(view => Promise.resolve(view === 'pending' && next === 'entregado' ? [] : [updated]));
    updateOrderStatus.mockResolvedValue(updated);
    const user = userEvent.setup();
    render(<OrdersPage />);
    const card = await screen.findByRole('article', { name: 'Pedido de Ana' });
    expect(within(card).getAllByRole('button')).toHaveLength(1);
    await user.click(within(card).getByRole('button', { name: action, exact: true }));
    expect(updateOrderStatus).toHaveBeenCalledWith(order.id, next);
    if (next === 'entregado') {
      await screen.findByText('No hay pedidos pendientes');
      expect(screen.queryByRole('article')).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Todos los pedidos', exact: true }));
    }
    expect(await within(await screen.findByRole('article', { name: 'Pedido de Ana' })).findByText(label, { exact: true })).toBeVisible();
  });

  it('no permite avanzar desde entregado', async () => {
    listOrders.mockResolvedValue([{ ...order, status: 'entregado' }]);
    render(<OrdersPage />);
    const card = await screen.findByRole('article', { name: 'Pedido de Ana' });
    expect(within(card).queryByRole('button')).not.toBeInTheDocument();
    expect(updateOrderStatus).not.toHaveBeenCalled();
  });

  it('mantiene el estado anterior y bloquea dobles pulsaciones mientras espera', async () => {
    const pending = deferred();
    listOrders.mockResolvedValue([order]);
    updateOrderStatus.mockReturnValue(pending.promise);
    const user = userEvent.setup();
    render(<OrdersPage />);
    const card = await screen.findByRole('article', { name: 'Pedido de Ana' });
    await user.dblClick(within(card).getByRole('button', { name: 'Iniciar preparación' }));
    expect(within(card).getByRole('button', { name: 'Actualizando…' })).toBeDisabled();
    expect(within(card).getByText('Recibido', { exact: true })).toBeVisible();
    expect(updateOrderStatus).toHaveBeenCalledTimes(1);
    listOrders.mockResolvedValue([{ ...order, status: 'en preparación' }]);
    await act(async () => pending.resolve({ ...order, status: 'en preparación' }));
    expect(await within(card).findByText('En preparación', { exact: true })).toBeVisible();
  });

  it.each(['La transición solicitada no está permitida.', 'No se encontró el pedido.', 'Ocurrió un error interno del servidor.'])('muestra el rechazo de la API: %s', async message => {
    listOrders.mockResolvedValue([order]);
    updateOrderStatus.mockRejectedValue(new Error(message));
    const user = userEvent.setup();
    render(<OrdersPage />);
    const card = await screen.findByRole('article', { name: 'Pedido de Ana' });
    await user.click(within(card).getByRole('button', { name: 'Iniciar preparación' }));
    expect(await within(card).findByRole('alert')).toHaveTextContent(message);
    expect(within(card).getByText('Recibido', { exact: true })).toBeVisible();
    expect(within(card).getByRole('button', { name: 'Iniciar preparación' })).toBeEnabled();
    expect(updateOrderStatus).toHaveBeenCalledTimes(1);
  });

  it('permite operar otro pedido mientras uno espera la respuesta', async () => {
    const pending = deferred();
    const other = { ...order, id: '507f1f77bcf86cd799439012', customerName: 'Beto' };
    listOrders.mockResolvedValue([order, other]);
    updateOrderStatus.mockReturnValue(pending.promise);
    const user = userEvent.setup();
    render(<OrdersPage />);
    const first = await screen.findByRole('article', { name: 'Pedido de Ana' });
    await user.click(within(first).getByRole('button', { name: 'Iniciar preparación' }));
    const second = screen.getByRole('article', { name: 'Pedido de Beto' });
    expect(within(second).getByRole('button', { name: 'Iniciar preparación' })).toBeEnabled();
    listOrders.mockResolvedValue([{ ...order, status: 'en preparación' }, other]);
    await act(async () => pending.resolve({ ...order, status: 'en preparación' }));
  });
});
