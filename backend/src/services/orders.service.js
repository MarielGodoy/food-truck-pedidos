import { Order } from '../models/order.model.js';
import { calculateTotal } from '../utils/money.js';

export async function createOrder(input) {
  const total = calculateTotal(input.items);
  return Order.create({ customerName: input.customerName, items: input.items, total });
}
