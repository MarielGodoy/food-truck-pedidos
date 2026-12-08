import mongoose from 'mongoose';

let connecting;

export function connectDatabase(uri) {
  if (mongoose.connection.readyState === 1) return Promise.resolve(mongoose);
  if (!connecting) {
    // Registrar la promesa antes de invocar el driver comparte incluso el arranque concurrente.
    connecting = Promise.resolve()
      .then(() => mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 5,
        minPoolSize: 0,
      }))
      .finally(() => { connecting = undefined; });
  }
  return connecting;
}

export async function disconnectDatabase() {
  // El cierre local espera al intento activo; una conexión fallida también debe poder limpiarse.
  try { await connecting; } catch { /* El error ya se propaga a quien solicitó la conexión. */ }
  await mongoose.disconnect();
  connecting = undefined;
}
