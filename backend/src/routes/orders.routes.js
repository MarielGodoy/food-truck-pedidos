import { Router } from 'express';
import { createOrder, listOrders, listPendingOrders, updateOrderStatus } from '../controllers/orders.controller.js';
import { validateOrder } from '../middlewares/validateOrder.js';
import { validateStatus } from '../middlewares/validateStatus.js';

export const ordersRouter = Router();
ordersRouter.get('/pending', listPendingOrders);
ordersRouter.get('/', listOrders);
ordersRouter.post('/', validateOrder, createOrder);
ordersRouter.patch('/:id/status', validateStatus, updateOrderStatus);
