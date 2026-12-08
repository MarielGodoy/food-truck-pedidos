const currency = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 2, maximumFractionDigits: 100 });
const date = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export function formatMoney(value) {
  if (value !== 0 && Math.abs(value) < 1e-100) return '$ ' + String(value).replace('.', ',');
  return currency.format(value);
}

export function formatDate(value) {
  return date.format(new Date(value));
}
