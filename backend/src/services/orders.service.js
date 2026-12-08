import { Order } from '../models/order.model.js';
import { calculateTotal } from '../utils/money.js';

export async function createOrder(input) {
  const total = calculateTotal(input.items);
  return Order.create({ customerName: input.customerName, items: input.items, total });
}

export async function listOrders() {
  return Order.find().sort({ createdAt: 1, _id: 1 });
}

export async function listPendingOrders() {
  return Order.find({ status: { $ne: 'entregado' } }).sort({ createdAt: 1, _id: 1 });
}
