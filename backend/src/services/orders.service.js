import { Order } from '../models/order.model.js';
import { calculateTotal } from '../utils/money.js';
import { AppError } from '../utils/AppError.js';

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

const predecessor = Object.freeze({
  'en preparación': 'recibido',
  listo: 'en preparación',
  entregado: 'listo',
});

export async function updateOrderStatus(id, status) {
  const previous = predecessor[status];
  // MongoDB compara el predecesor y cambia el estado en una sola operación.
  if (previous) {
    const order = await Order.findOneAndUpdate(
      { _id: id, status: previous },
      { $set: { status } },
      { returnDocument: 'after', runValidators: true, upsert: false },
    );
    if (order) return order;
  }
  if (!await Order.exists({ _id: id })) {
    throw new AppError(404, 'ORDER_NOT_FOUND', 'El pedido solicitado no existe.');
  }
  throw new AppError(400, 'INVALID_TRANSITION', 'El estado solo puede avanzar al siguiente de la secuencia: recibido → en preparación → listo → entregado.');
}
