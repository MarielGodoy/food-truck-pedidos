import { Router } from 'express';
import { createOrder, listOrders } from '../controllers/orders.controller.js';
import { validateOrder } from '../middlewares/validateOrder.js';

export const ordersRouter = Router();
ordersRouter.get('/', listOrders);
ordersRouter.post('/', validateOrder, createOrder);
