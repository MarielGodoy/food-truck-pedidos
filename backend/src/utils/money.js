import Big from 'big.js';
import { AppError } from './AppError.js';

const Decimal = Big();
Decimal.strict = true;

export function calculateTotal(items) {
  const exact = items.reduce((sum, item) => sum.plus(
    new Decimal(String(item.unitPrice)).times(String(item.quantity)),
  ), new Decimal('0'));
  const total = Number(exact.toString());
  // Se compara la representación decimal publicada en JSON, sin tolerancias ni redondeos.
  if (!Number.isFinite(total)
    || (Number.isInteger(total) && !Number.isSafeInteger(total))
    || !exact.eq(new Decimal(String(total)))) {
    throw new AppError(400, 'UNSAFE_TOTAL', 'El total no puede representarse de forma segura como número.');
  }
  return total;
}
