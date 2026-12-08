export const order = {
  id: '507f1f77bcf86cd799439011',
  customerName: 'Ana',
  items: [{ name: 'Hamburguesa', quantity: 2, unitPrice: 1500.25 }],
  total: 3000.5,
  status: 'recibido',
  createdAt: '2026-12-07T20:00:00.000Z',
};

export function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}
