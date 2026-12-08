import { createApp } from './app.js';
import { readConfig } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';

try {
  const config = readConfig();
  await connectDatabase(config.mongoUri);
  const server = createApp(config).listen(config.port, () => {
    console.log('Servidor iniciado en el puerto ' + config.port + '.');
  });
  server.once('error', async () => {
    console.error('No se pudo iniciar el servidor HTTP.');
    await disconnectDatabase();
    process.exitCode = 1;
  });
  const shutdown = () => server.close(async () => { await disconnectDatabase(); });
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
} catch (error) {
  console.error(error.message.startsWith('La variable ') ? error.message : 'No se pudo iniciar el servidor o conectar con MongoDB.');
  await disconnectDatabase();
  process.exitCode = 1;
}
