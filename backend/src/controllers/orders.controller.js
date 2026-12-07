import * as orders from '../services/orders.service.js';

export async function createOrder(req, res) {
  const order = await orders.createOrder(req.orderInput);
  res.status(201).json({ data: order });
}

export async function listOrders(_req, res) {
  res.status(200).json({ data: await orders.listOrders() });
}

export async function listPendingOrders(_req, res) {
  res.status(200).json({ data: await orders.listPendingOrders() });
}

export async function updateOrderStatus(req, res) {
  const order = await orders.updateOrderStatus(req.params.id, req.statusInput);
  res.status(200).json({ data: order });
}
