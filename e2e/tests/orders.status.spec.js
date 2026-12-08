import { test, expect, createOrder } from '../fixtures/app.js';

test('HU-04: confirma cada transición y conserva el estado después de recargar', async ({ page, request, app }) => {
  const order = await createOrder(request, app, 'Cliente de cocina');
  await page.goto(app.frontendUrl);
  const card = page.getByRole('article', { name: 'Pedido de Cliente de cocina' });
  await expect(card.getByText('Recibido', { exact: true })).toBeVisible();
  for (const [action, next, label] of [
    ['Iniciar preparación', 'en preparación', 'En preparación'],
    ['Marcar como listo', 'listo', 'Listo'],
    ['Marcar como entregado', 'entregado', 'Entregado'],
  ]) {
    const confirmed = page.waitForResponse(response => response.url() === app.apiUrl + '/api/orders/' + order.id + '/status' && response.request().method() === 'PATCH');
    await card.getByRole('button', { name: action, exact: true }).click();
    const response = await confirmed;
    expect(response.status()).toBe(200);
    expect((await response.json()).data.status).toBe(next);
    if (next === 'entregado') {
      await expect(card).toHaveCount(0);
      await expect(page.getByText('No hay pedidos pendientes')).toBeVisible();
      await page.getByRole('button', { name: 'Todos los pedidos', exact: true }).click();
    }
    await expect(card.getByText(label, { exact: true })).toBeVisible();
    const reload = page.waitForResponse(response => response.url() === app.apiUrl + '/api/orders/pending' && response.request().method() === 'GET');
    await page.reload();
    const pending = (await (await reload).json()).data;
    if (next === 'entregado') {
      expect(pending.some(entry => entry.id === order.id)).toBe(false);
      await page.getByRole('button', { name: 'Todos los pedidos', exact: true }).click();
    } else {
      expect(pending.find(entry => entry.id === order.id).status).toBe(next);
    }
    await expect(card.getByText(label, { exact: true })).toBeVisible();
    const stored = await request.get(app.apiUrl + '/api/orders');
    expect((await stored.json()).data.find(entry => entry.id === order.id).status).toBe(next);
  }
  await expect(card.getByRole('button')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
