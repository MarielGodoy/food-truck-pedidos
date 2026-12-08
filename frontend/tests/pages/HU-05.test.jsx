import { beforeEach, describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import OrdersPage from '../../src/pages/OrdersPage.jsx';
import { createOrder, listOrders } from '../../src/services/api.js';
import { fillOrder } from '../fixtures/form.js';

vi.mock('../../src/services/api.js', () => ({ listOrders: vi.fn(), createOrder: vi.fn(), updateOrderStatus: vi.fn() }));
beforeEach(() => { listOrders.mockReset().mockResolvedValue([]); createOrder.mockReset(); });

describe('HU-05 · Validaciones y errores', () => {
  it('muestra errores obligatorios, asocia los mensajes y enfoca el primer campo inválido', async () => {
    const user = userEvent.setup();
    render(<OrdersPage />);
    await user.click(screen.getByRole('button', { name: 'Registrar pedido' }));
    const customer = screen.getByRole('textbox', { name: 'Nombre del cliente' });
    expect(customer).toHaveAttribute('aria-invalid', 'true');
    expect(customer).toHaveAccessibleDescription('Ingresá el nombre del cliente.');
    expect(customer).toHaveFocus();
    expect(createOrder).not.toHaveBeenCalled();
  });

  it.each([
    ['Nombre del cliente', '   ', 'Ingresá el nombre del cliente.'],
    ['Nombre del ítem', '   ', 'Ingresá el nombre del ítem.'],
    ['Cantidad', '', 'Ingresá una cantidad entera mayor que cero.'],
    ['Cantidad', '0', 'Ingresá una cantidad entera mayor que cero.'],
    ['Cantidad', '-1', 'Ingresá una cantidad entera mayor que cero.'],
    ['Cantidad', '1.5', 'Ingresá una cantidad entera mayor que cero.'],
    ['Cantidad', '2abc', 'Ingresá una cantidad entera mayor que cero.'],
    ['Precio unitario ($)', '', 'Ingresá un precio válido mayor o igual que cero.'],
    ['Precio unitario ($)', '-1', 'Ingresá un precio válido mayor o igual que cero.'],
    ['Precio unitario ($)', 'Infinity', 'Ingresá un precio válido mayor o igual que cero.'],
    ['Precio unitario ($)', '3abc', 'Ingresá un precio válido mayor o igual que cero.'],
    ['Precio unitario ($)', '1,2,3', 'Ingresá un precio válido mayor o igual que cero.'],
  ])('rechaza %s = "%s" antes de llamar a la API', async (label, value, message) => {
    const user = userEvent.setup();
    render(<OrdersPage />);
    await fillOrder(user);
    const input = screen.getByRole('textbox', { name: label, exact: true });
    await user.clear(input);
    if (value) await user.type(input, value);
    await user.click(screen.getByRole('button', { name: 'Registrar pedido' }));
    expect(screen.getByText(message)).toBeVisible();
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(createOrder).not.toHaveBeenCalled();
  });

  it('rechaza un pedido sin ítems y permite agregar uno nuevamente', async () => {
    const user = userEvent.setup();
    render(<OrdersPage />);
    await user.type(screen.getByRole('textbox', { name: 'Nombre del cliente' }), 'Ana');
    await user.click(screen.getByRole('button', { name: 'Quitar ítem 1' }));
    await user.click(screen.getByRole('button', { name: 'Registrar pedido' }));
    expect(screen.getByText('Agregá al menos un ítem al pedido.')).toBeVisible();
    expect(createOrder).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Agregar ítem' }));
    expect(screen.getByRole('group', { name: 'Ítem 1', exact: true })).toBeVisible();
  });

  it('expone el mensaje de la API en la región visible del formulario', async () => {
    createOrder.mockRejectedValue(new Error('Mensaje de validación recibido desde la API.'));
    const user = userEvent.setup();
    render(<OrdersPage />);
    await fillOrder(user);
    await user.click(screen.getByRole('button', { name: 'Registrar pedido' }));
    expect(await within(screen.getByRole('form', { name: 'Nuevo pedido' })).findByRole('alert')).toHaveTextContent('Mensaje de validación recibido desde la API.');
  });
});
