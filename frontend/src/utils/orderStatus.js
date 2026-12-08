export const statuses = ['recibido', 'en preparación', 'listo', 'entregado'];
export const statusLabels = ['Recibido', 'En preparación', 'Listo', 'Entregado'];

export function statusLabel(status) {
  return statusLabels[statuses.indexOf(status)] || status;
}
