function parseNumeric(value) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!/^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:e[+-]?\d+)?$/i.test(text)) return NaN;
  return Number(text.replace(',', '.'));
}

export function validateOrderForm(customerName, items) {
  const errors = {};
  if (!customerName.trim()) errors.customerName = 'Ingresá el nombre del cliente.';
  if (items.length === 0) errors.items = 'Agregá al menos un ítem al pedido.';
  const normalized = items.map(item => {
    const prefix = 'item-' + item.id + '-';
    if (!item.name.trim()) errors[prefix + 'name'] = 'Ingresá el nombre del ítem.';
    const quantity = parseNumeric(item.quantity);
    const unitPrice = parseNumeric(item.unitPrice);
    if (!Number.isInteger(quantity) || quantity <= 0) errors[prefix + 'quantity'] = 'Ingresá una cantidad entera mayor que cero.';
    if (!Number.isFinite(unitPrice) || unitPrice < 0) errors[prefix + 'unitPrice'] = 'Ingresá un precio válido mayor o igual que cero.';
    return { name: item.name.trim(), quantity, unitPrice };
  });
  return { errors, input: { customerName: customerName.trim(), items: normalized } };
}
