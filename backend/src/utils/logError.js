// Solo salen valores de estas listas; nunca se serializa el error ni el request.
const stages = new Set(['configuration', 'database.connect']);
const errorStages = new WeakMap();
const types = new Set([
  'Error', 'TypeError', 'RangeError', 'SyntaxError', 'URIError',
  'MongoParseError', 'MongoInvalidArgumentError', 'MongoServerError',
  'MongoNetworkError', 'MongoNetworkTimeoutError',
  'MongoServerSelectionError', 'MongooseServerSelectionError',
]);
const configurationReasons = new Map([
  ['La variable MONGODB_URI es obligatoria.', 'MISSING_MONGODB_URI'],
  ['La variable PORT debe ser un entero entre 1 y 65535.', 'INVALID_PORT'],
  ['La variable CORS_ORIGIN debe contener un origen HTTP o HTTPS, sin ruta ni credenciales.', 'INVALID_CORS_ORIGIN'],
]);
const codeReasons = new Map([
  [18, 'AUTHENTICATION_FAILED'], [13, 'ACCESS_DENIED'], [8000, 'DATABASE_ERROR'],
  ['ENOTFOUND', 'DNS_ERROR'], ['EAI_AGAIN', 'DNS_ERROR'],
  ['ECONNREFUSED', 'CONNECTION_ERROR'], ['ECONNRESET', 'CONNECTION_ERROR'], ['ETIMEDOUT', 'CONNECTION_ERROR'],
  ['ERR_TLS_CERT_ALTNAME_INVALID', 'TLS_ERROR'], ['CERT_HAS_EXPIRED', 'TLS_ERROR'],
  ['UNABLE_TO_VERIFY_LEAF_SIGNATURE', 'TLS_ERROR'], ['UNABLE_TO_GET_ISSUER_CERT_LOCALLY', 'TLS_ERROR'],
  ['DEPTH_ZERO_SELF_SIGNED_CERT', 'TLS_ERROR'],
]);

export async function withErrorStage(stage, operation) {
  try {
    return await operation();
  } catch (error) {
    if (error !== null && typeof error === 'object' && stages.has(stage)) errorStages.set(error, stage);
    throw error;
  }
}

function details(error, stage, type) {
  if (stage === 'configuration') {
    return { reason: configurationReasons.get(error?.message) || 'INVALID_CONFIGURATION' };
  }
  // Algunos drivers envuelven DNS/TLS en cause. Profundidad acotada, incluso ante ciclos.
  for (let current = error, depth = 0; current && depth < 3; current = current.cause, depth++) {
    if (codeReasons.has(current.code)) {
      const authentication = current.code === 8000 && current.name === 'MongoServerError'
        && typeof current.message === 'string' && /bad auth|authentication failed/i.test(current.message);
      return { reason: authentication ? 'AUTHENTICATION_FAILED' : codeReasons.get(current.code), code: current.code };
    }
  }
  if (type === 'MongoParseError' || type === 'MongoInvalidArgumentError') return { reason: 'INVALID_CONNECTION_STRING' };
  if (type === 'MongoServerSelectionError' || type === 'MongooseServerSelectionError') return { reason: 'SERVER_SELECTION_ERROR' };
  if (type === 'MongoNetworkError' || type === 'MongoNetworkTimeoutError') return { reason: 'CONNECTION_ERROR' };
  if (type === 'MongoServerError') return { reason: 'DATABASE_ERROR' };
  return { reason: 'UNEXPECTED_ERROR' };
}

export function logError(error) {
  try {
    const stage = error !== null && typeof error === 'object' ? errorStages.get(error) || 'request' : 'request';
    const type = types.has(error?.name) ? error.name : 'UnknownError';
    const { reason, code } = details(error, stage, type);
    console.error(JSON.stringify({ event: 'backend_error', stage, reason, type, ...(code === undefined ? {} : { code }) }));
  } catch { /* Un fallo del diagnóstico no puede cambiar la respuesta HTTP existente. */ }
}
