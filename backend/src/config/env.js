export function readConfig(env = process.env) {
  const mongoUri = env.MONGODB_URI?.trim();
  if (!mongoUri) throw new Error('La variable MONGODB_URI es obligatoria.');

  const rawPort = env.PORT?.trim() || '3000';
  const port = Number(rawPort);
  if (!/^\d+$/.test(rawPort) || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('La variable PORT debe ser un entero entre 1 y 65535.');
  }

  const corsOrigin = env.CORS_ORIGIN?.trim() || '';
  if (corsOrigin) {
    let url;
    try { url = new URL(corsOrigin); } catch { /* El error público no incluye el valor configurado. */ }
    if (!url || !['http:', 'https:'].includes(url.protocol) || url.origin !== corsOrigin) {
      throw new Error('La variable CORS_ORIGIN debe contener un origen HTTP o HTTPS, sin ruta ni credenciales.');
    }
  }
  return { mongoUri, port, corsOrigin };
}
