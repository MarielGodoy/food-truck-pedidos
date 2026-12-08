import { test, expect, createOrder } from '../fixtures/app.js';

test('HU-02 y HU-03: distingue las listas vacías y alterna las vistas', async ({ page, app }) => {
  await page.goto(app.frontendUrl);
  await expect(page.getByText('No hay pedidos pendientes')).toBeVisible();
  await page.getByRole('button', { name: 'Todos los pedidos', exact: true }).click();
  await expect(page.getByText('Todavía no hay pedidos')).toBeVisible();
  await page.getByRole('button', { name: 'Solo pendientes', exact: true }).click();
  await expect(page.getByText('No hay pedidos pendientes')).toBeVisible();
});

test('HU-03: conserva el orden de llegada y excluye entregados de pendientes', async ({ page, request, app }, testInfo) => {
  const oldest = await createOrder(request, app, 'Martina');
  const middle = await createOrder(request, app, 'Nicolás');
  const newest = await createOrder(request, app, 'Lucía');
  for (const status of ['en preparación', 'listo']) {
    expect((await request.patch(app.apiUrl + '/api/orders/' + oldest.id + '/status', { data: { status } })).status()).toBe(200);
  }
  for (const status of ['en preparación', 'listo', 'entregado']) {
    expect((await request.patch(app.apiUrl + '/api/orders/' + middle.id + '/status', { data: { status } })).status()).toBe(200);
  }
  await page.goto(app.frontendUrl);
  await expect(page.getByRole('button', { name: 'Solo pendientes', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('article')).toHaveCount(2);
  await expect(page.getByRole('article').getByRole('heading', { level: 3 })).toHaveText(['Martina', 'Lucía']);
  await expect(page.getByRole('article', { name: 'Pedido de Martina' }).getByText('Listo', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Todos los pedidos', exact: true }).click();
  await expect(page.getByRole('article')).toHaveCount(3);
  await expect(page.getByRole('article').getByRole('heading', { level: 3 })).toHaveText(['Martina', 'Nicolás', 'Lucía']);
  await expect(page.getByRole('article', { name: 'Pedido de Nicolás' }).getByText('Entregado', { exact: true })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('todos-los-pedidos.png'), fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(newest.id).not.toBe(oldest.id);
});
