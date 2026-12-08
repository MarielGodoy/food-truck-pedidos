import { test, expect } from '../fixtures/app.js';

test('HU-01: crea un pedido con varios ítems y lo recupera de la API al recargar', async ({ page, request, app }, testInfo) => {
  await page.goto(app.frontendUrl);
  await page.getByRole('textbox', { name: 'Nombre del cliente', exact: true }).fill('Ana del mostrador');
  const first = page.getByRole('group', { name: 'Ítem 1', exact: true });
  await first.getByRole('textbox', { name: 'Nombre del ítem' }).fill('Hamburguesa completa');
  await first.getByRole('textbox', { name: 'Cantidad' }).fill('2');
  await first.getByRole('textbox', { name: 'Precio unitario ($)', exact: true }).fill('1500,25');
  await page.getByRole('button', { name: 'Agregar ítem' }).click();
  const second = page.getByRole('group', { name: 'Ítem 2', exact: true });
  await second.getByRole('textbox', { name: 'Nombre del ítem' }).fill('Agua');
  await second.getByRole('textbox', { name: 'Cantidad' }).fill('1');
  await second.getByRole('textbox', { name: 'Precio unitario ($)', exact: true }).fill('0');
  const posted = page.waitForResponse(response => response.url() === app.apiUrl + '/api/orders' && response.request().method() === 'POST');
  await page.getByRole('button', { name: 'Registrar pedido' }).click();
  const response = await posted;
  expect(response.status()).toBe(201);
  const { data: created } = await response.json();
  expect(created.status).toBe('recibido');
  expect(created.total).toBe(3000.5);
  const card = page.getByRole('article', { name: 'Pedido de Ana del mostrador' });
  await expect(card).toBeVisible();
  await expect(card.getByText(/3\.000,50/)).toBeVisible();
  const loaded = page.waitForResponse(response => response.url().startsWith(app.apiUrl + '/api/orders') && response.request().method() === 'GET');
  await page.reload();
  expect((await (await loaded).json()).data.some(order => order.id === created.id)).toBe(true);
  await expect(card).toBeVisible();
  const stored = await request.get(app.apiUrl + '/api/orders');
  expect((await stored.json()).data.find(order => order.id === created.id).items).toHaveLength(2);
  await page.screenshot({ path: testInfo.outputPath('pedido-registrado.png'), fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('HU-05: el formulario inválido muestra errores y no envía solicitudes de creación', async ({ page, app }) => {
  await page.goto(app.frontendUrl);
  const posts = [];
  page.on('request', request => { if (request.method() === 'POST') posts.push(request.url()); });
  await page.getByRole('button', { name: 'Registrar pedido' }).click();
  await expect(page.getByText('Ingresá el nombre del cliente.')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Nombre del cliente', exact: true })).toBeFocused();
  expect(posts).toHaveLength(0);
});
