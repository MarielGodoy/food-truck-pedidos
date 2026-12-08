import express from 'express';
import { AppError } from '../utils/AppError.js';

const parser = express.json({ limit: Infinity });

export function parseJson(req, res, next) {
  parser(req, res, (error) => {
    // Solo en el límite del parser se normalizan los errores de entrada HTTP.
    // Un error de otra capa con status=400 sigue siendo un fallo interno.
    if (error && error.status >= 400 && error.status < 500) {
      return next(new AppError(400, 'VALIDATION_ERROR', 'El cuerpo de la solicitud debe contener JSON válido con una codificación admitida.'));
    }
    next(error);
  });
}
