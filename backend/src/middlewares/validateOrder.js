import { AppError } from '../utils/AppError.js';

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isName = (value) => typeof value === 'string' && value.trim().length > 0;
const invalid = (message) => { throw new AppError(400, 'VALIDATION_ERROR', message); };

export function validateOrder(req, _res, next) {
  const body = req.body;
  if (!isObject(body)) invalid('El cuerpo de la solicitud debe ser un objeto.');
  if (!isName(body.customerName)) invalid('El nombre del cliente es obligatorio y debe ser un texto con contenido.');
  if (!Array.isArray(body.items) || body.items.length === 0) invalid('El pedido debe contener al menos un ítem.');

  const items = body.items.map((item, index) => {
    if (!isObject(item)) invalid('Cada ítem debe ser un objeto.');
    if (!isName(item.name)) invalid('El nombre del ítem ' + (index + 1) + ' debe ser un texto con contenido.');
    if (typeof item.quantity !== 'number' || !Number.isInteger(item.quantity) || item.quantity <= 0) {
      invalid('La cantidad del ítem ' + (index + 1) + ' debe ser un número entero mayor que cero.');
    }
    if (typeof item.unitPrice !== 'number' || !Number.isFinite(item.unitPrice) || item.unitPrice < 0) {
      invalid('El precio unitario del ítem ' + (index + 1) + ' debe ser un número finito mayor o igual que cero.');
    }
    return { name: item.name.trim(), quantity: item.quantity, unitPrice: item.unitPrice };
  });

  req.orderInput = { customerName: body.customerName.trim(), items };
  next();
}
