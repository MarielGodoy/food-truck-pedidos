import { AppError } from '../utils/AppError.js';
import { logError } from '../utils/logError.js';

export function notFound(_req, _res, next) {
  next(new AppError(404, 'ROUTE_NOT_FOUND', 'La ruta solicitada no existe.'));
}

export function errorHandler(error, _req, res, _next) {
  if (error instanceof URIError && error.status === 400) {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'La URL de la solicitud contiene una codificación inválida.' } });
  }
  if (error instanceof AppError) {
    return res.status(error.status).json({ error: { code: error.code, message: error.message } });
  }
  logError(error);
  return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Ocurrió un error interno del servidor.' } });
}
