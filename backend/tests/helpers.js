import mongoose from 'mongoose';

export const validOrder = () => ({
  customerName: 'Ana',
  items: [{ name: 'Hamburguesa', quantity: 2, unitPrice: 1500.25 }],
});

export const withItem = (fields) => ({
  ...validOrder(),
  items: [{ ...validOrder().items[0], ...fields }],
});

export const orders = () => mongoose.connection.collection('orders');

export async function seedOrders(entries) {
  const documents = entries.map((entry) => ({
    _id: new mongoose.Types.ObjectId(),
    ...validOrder(),
    total: 3000.5,
    status: 'recibido',
    createdAt: new Date('2026-01-01T12:00:00.000Z'),
    ...entry,
  }));
  await orders().insertMany(documents);
  return documents;
}
