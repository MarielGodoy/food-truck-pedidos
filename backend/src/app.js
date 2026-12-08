import express from 'express';
import cors from 'cors';
import { corsOptions } from './config/cors.js';
import { ordersRouter } from './routes/orders.routes.js';
import { errorHandler, notFound } from './middlewares/errorHandler.js';
import { parseJson } from './middlewares/parseJson.js';

export function createApp({ corsOrigin = '' } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors(corsOptions(corsOrigin)));
  app.use(parseJson);
  app.use('/api/orders', ordersRouter);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
