const unreadable = () => new Error('El servicio devolvió una respuesta que no pudimos interpretar.');

function apiBase() {
  let url;
  try { url = new URL(import.meta.env.VITE_API_URL?.trim()); } catch { /* Mostrar un mensaje seguro. */ }
  if (!url || !['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error('No se configuró correctamente la conexión con el servicio de pedidos.');
  }
  return url.href.replace(/\/+$/, '');
}

async function request(path, { method = 'GET', body, signal } = {}) {
  const url = apiBase() + path;
  let response;
  try {
    response = await fetch(url, { method, signal, ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }) });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('No pudimos conectar con el servicio de pedidos. Intentá nuevamente.');
  }
  let payload;
  try { payload = await response.json(); } catch { throw unreadable(); }
  if (!response.ok) {
    const error = new Error(typeof payload?.error?.message === 'string' && payload.error.message.trim() ? payload.error.message : 'No pudimos completar la solicitud. Intentá nuevamente.');
    error.code = payload?.error?.code;
    error.status = response.status;
    throw error;
  }
  if (!payload || !Object.hasOwn(payload, 'data')) throw unreadable();
  return payload.data;
}

export async function listOrders(view = 'all', options = {}) {
  const data = await request('/api/orders' + (view === 'pending' ? '/pending' : ''), options);
  if (!Array.isArray(data)) throw unreadable();
  return data;
}

export function createOrder(input) {
  return request('/api/orders', { method: 'POST', body: input });
}

export function updateOrderStatus(id, status) {
  return request('/api/orders/' + encodeURIComponent(id) + '/status', { method: 'PATCH', body: { status } });
}
