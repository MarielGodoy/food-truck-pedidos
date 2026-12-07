import * as orders from '../services/orders.service.js';

export async function createOrder(req, res) {
  const order = await orders.createOrder(req.orderInput);
  res.status(201).json({ data: order });
}
