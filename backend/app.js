import express from 'express';
import { createApp } from './src/app.js';
import { readConfig } from './src/config/env.js';
import { connectDatabase } from './src/config/db.js';
import { withErrorStage } from './src/utils/logError.js';

// Entrada nativa de Vercel: exportar Express sin abrir puertos ni cerrar el proceso.
const app = express();
app.disable('x-powered-by');
app.use(createApp({
  corsOrigin: process.env.CORS_ORIGIN?.trim() || '',
  ensureDatabase: async () => {
    const { mongoUri } = await withErrorStage('configuration', () => readConfig());
    await withErrorStage('database.connect', () => connectDatabase(mongoUri));
  },
}));

export default app;
