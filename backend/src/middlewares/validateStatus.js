import { ORDER_STATUSES } from '../models/order.model.js';
import { AppError } from '../utils/AppError.js';

export function validateStatus(req, _res, next) {
  if (!/^[a-fA-F0-9]{24}$/.test(req.params.id)) {
    throw new AppError(400, 'INVALID_ID', 'El identificador del pedido debe contener 24 caracteres hexadecimales.');
  }
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body) || typeof req.body.status !== 'string') {
    throw new AppError(400, 'VALIDATION_ERROR', 'El estado solicitado es obligatorio y debe ser un texto.');
  }
  if (!ORDER_STATUSES.includes(req.body.status)) {
    throw new AppError(400, 'INVALID_TRANSITION', 'El estado solicitado no es válido.');
  }
  req.statusInput = req.body.status;
  next();
}
