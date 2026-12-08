import { screen, within } from '@testing-library/react';

export async function fillItem(user, index = 1, { name = 'Hamburguesa', quantity = '2', price = '1500,25' } = {}) {
  const fields = within(screen.getByRole('group', { name: 'Ítem ' + index, exact: true }));
  for (const [label, value] of [['Nombre del ítem', name], ['Cantidad', quantity], ['Precio unitario ($)', price]]) {
    const input = fields.getByRole('textbox', { name: label, exact: true });
    await user.clear(input);
    if (value) await user.type(input, value);
  }
}

export async function fillOrder(user, customer = 'Ana') {
  await user.type(screen.getByRole('textbox', { name: 'Nombre del cliente', exact: true }), customer);
  await fillItem(user);
}
