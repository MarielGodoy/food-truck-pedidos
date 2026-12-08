import { beforeEach, describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import OrdersPage from '../../src/pages/OrdersPage.jsx';
import { listOrders, createOrder } from '../../src/services/api.js';
import { order, deferred } from '../fixtures/orders.js';
import { fillOrder, fillItem } from '../fixtures/form.js';

vi.mock('../../src/services/api.js', () => ({ listOrders: vi.fn(), createOrder: vi.fn(), updateOrderStatus: vi.fn() }));
beforeEach(() => { listOrders.mockReset().mockResolvedValue([]); createOrder.mockReset().mockResolvedValue(order); });

describe('HU-01 · Crear pedido', () => {
  it('registra un ítem, muestra el pedido confirmado y limpia el formulario', async () => {
    listOrders.mockResolvedValueOnce([]).mockResolvedValue([order]);
    const user = userEvent.setup();
    render(<OrdersPage />);
    await fillOrder(user, '  Ana  ');
    await user.click(screen.getByRole('button', { name: 'Registrar pedido' }));
    expect(createOrder).toHaveBeenCalledWith({ customerName: 'Ana', items: [{ name: 'Hamburguesa', quantity: 2, unitPrice: 1500.25 }] });
    expect(await screen.findByRole('article', { name: 'Pedido de Ana' })).toBeVisible();
    expect(screen.getByText('Pedido registrado correctamente.')).toBeVisible();
    expect(screen.getByRole('textbox', { name: 'Nombre del cliente' })).toHaveValue('');
  });

  it('permite varios ítems, nombres repetidos y precio cero', async () => {
    const user = userEvent.setup();
    render(<OrdersPage />);
    await fillOrder(user);
    await user.click(screen.getByRole('button', { name: 'Agregar ítem' }));
    await fillItem(user, 2, { name: 'Hamburguesa', quantity: '1', price: '0' });
    await user.click(screen.getByRole('button', { name: 'Registrar pedido' }));
    await waitFor(() => expect(createOrder).toHaveBeenCalledWith({ customerName: 'Ana', items: [order.items[0], { name: 'Hamburguesa', quantity: 1, unitPrice: 0 }] }));
  });

  it('quita renglones sin perder los valores de los otros ítems', async () => {
    const user = userEvent.setup();
    render(<OrdersPage />);
    await fillOrder(user);
    await user.click(screen.getByRole('button', { name: 'Agregar ítem' }));
    await fillItem(user, 2, { name: 'Agua', quantity: '1', price: '800' });
    await user.click(screen.getByRole('button', { name: 'Quitar ítem 1' }));
    await user.click(screen.getByRole('button', { name: 'Registrar pedido' }));
    expect(createOrder).toHaveBeenCalledWith({ customerName: 'Ana', items: [{ name: 'Agua', quantity: 1, unitPrice: 800 }] });
  });

  it('impide envíos duplicados mientras espera la confirmación', async () => {
    const pending = deferred();
    createOrder.mockReturnValue(pending.promise);
    const user = userEvent.setup();
    render(<OrdersPage />);
    await fillOrder(user);
    await user.dblClick(screen.getByRole('button', { name: 'Registrar pedido' }));
    expect(screen.getByRole('button', { name: 'Registrando pedido…' })).toBeDisabled();
    expect(createOrder).toHaveBeenCalledTimes(1);
    pending.resolve(order);
    await screen.findByText('Pedido registrado correctamente.');
  });

  it('conserva los datos y muestra el mensaje del backend si falla el registro', async () => {
    createOrder.mockRejectedValue(new Error('El total no puede representarse de forma segura como número.'));
    const user = userEvent.setup();
    render(<OrdersPage />);
    await fillOrder(user);
    await user.click(screen.getByRole('button', { name: 'Registrar pedido' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('El total no puede representarse de forma segura como número.');
    expect(screen.getByRole('textbox', { name: 'Nombre del cliente' })).toHaveValue('Ana');
    expect(screen.getByRole('button', { name: 'Registrar pedido' })).toBeEnabled();
    expect(screen.queryByText('Pedido registrado correctamente.')).not.toBeInTheDocument();
  });

  it('conserva todos los decimales y no envía campos calculados por el servidor', async () => {
    const user = userEvent.setup();
    render(<OrdersPage />);
    await user.type(screen.getByRole('textbox', { name: 'Nombre del cliente' }), 'Ana');
    await fillItem(user, 1, { price: '1.234' });
    await user.click(screen.getByRole('button', { name: 'Registrar pedido' }));
    expect(createOrder).toHaveBeenCalledWith({ customerName: 'Ana', items: [{ name: 'Hamburguesa', quantity: 2, unitPrice: 1.234 }] });
  });

  it('distingue el registro confirmado de un fallo posterior al refrescar el listado', async () => {
    listOrders.mockResolvedValueOnce([]).mockRejectedValue(new Error('No se pudo refrescar la lista.'));
    const user = userEvent.setup();
    render(<OrdersPage />);
    await fillOrder(user);
    await user.click(screen.getByRole('button', { name: 'Registrar pedido' }));
    expect(await screen.findByText('Pedido registrado correctamente.')).toBeVisible();
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo refrescar la lista.');
    expect(screen.getByRole('article', { name: 'Pedido de Ana' })).toBeVisible();
    expect(createOrder).toHaveBeenCalledTimes(1);
  });
});
