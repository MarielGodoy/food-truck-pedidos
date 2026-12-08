import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../../src/config/db.js';
import { testDatabaseUri } from '../setup.js';

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}

beforeEach(async () => {
  // La base real del setup permanece abierta; solo se simula el arranque del pool.
  vi.spyOn(mongoose, 'disconnect').mockResolvedValue(undefined);
  await disconnectDatabase();
  vi.spyOn(mongoose.connection, 'readyState', 'get').mockReturnValue(0);
});
afterEach(() => vi.restoreAllMocks());

describe('Despliegue: reutilización de MongoDB', () => {
  it('comparte un único intento entre ocho solicitudes concurrentes y espera su confirmación', async () => {
    const gate = deferred();
    const connect = vi.spyOn(mongoose, 'connect').mockReturnValue(gate.promise);
    let completed = false;
    const requests = Array.from({ length: 8 }, () => connectDatabase(testDatabaseUri()));
    const finished = Promise.all(requests).then(() => { completed = true; });
    await Promise.resolve();
    expect(connect).toHaveBeenCalledTimes(1);
    expect(completed).toBe(false);
    gate.resolve(mongoose);
    await finished;
    expect(completed).toBe(true);
  });

  it('limita el pool y mantiene el timeout de selección del servidor', async () => {
    const connect = vi.spyOn(mongoose, 'connect').mockResolvedValue(mongoose);
    await connectDatabase(testDatabaseUri());
    expect(connect).toHaveBeenCalledWith(testDatabaseUri(), { serverSelectionTimeoutMS: 5000, maxPoolSize: 5, minPoolSize: 0 });
  });

  it('reutiliza la conexión disponible sin abrir otro pool', async () => {
    const state = vi.spyOn(mongoose.connection, 'readyState', 'get').mockReturnValue(1);
    const connect = vi.spyOn(mongoose, 'connect').mockResolvedValue(mongoose);
    await connectDatabase(testDatabaseUri());
    await connectDatabase(testDatabaseUri());
    expect(state).toHaveBeenCalled();
    expect(connect).not.toHaveBeenCalled();
  });

  it('permite un nuevo intento después de un fallo inicial compartido', async () => {
    const failure = new Error('FALLO_TEMPORAL_DE_PRUEBA');
    const connect = vi.spyOn(mongoose, 'connect').mockRejectedValueOnce(failure).mockResolvedValue(mongoose);
    const attempts = await Promise.allSettled([connectDatabase(testDatabaseUri()), connectDatabase(testDatabaseUri())]);
    expect(attempts.map(attempt => attempt.status)).toEqual(['rejected', 'rejected']);
    expect(connect).toHaveBeenCalledTimes(1);
    await expect(connectDatabase(testDatabaseUri())).resolves.toBe(mongoose);
    expect(connect).toHaveBeenCalledTimes(2);
  });

  it('libera el intento fallido aunque el driver lance el error antes de devolver una promesa', async () => {
    const failure = new Error('FALLO_SINCRONO_DE_PRUEBA');
    const connect = vi.spyOn(mongoose, 'connect').mockImplementationOnce(() => { throw failure; }).mockResolvedValue(mongoose);
    await expect(connectDatabase(testDatabaseUri())).rejects.toBe(failure);
    await expect(connectDatabase(testDatabaseUri())).resolves.toBe(mongoose);
    expect(connect).toHaveBeenCalledTimes(2);
  });

  it('reconecta si la conexión de una invocación anterior ya está cerrada', async () => {
    const state = vi.spyOn(mongoose.connection, 'readyState', 'get').mockReturnValue(1);
    const connect = vi.spyOn(mongoose, 'connect').mockResolvedValue(mongoose);
    await connectDatabase(testDatabaseUri());
    state.mockReturnValue(0);
    await connectDatabase(testDatabaseUri());
    expect(connect).toHaveBeenCalledTimes(1);
  });

  it('permite volver a conectar después del cierre explícito del servidor local', async () => {
    const connect = vi.spyOn(mongoose, 'connect').mockResolvedValue(mongoose);
    await connectDatabase(testDatabaseUri());
    await disconnectDatabase();
    await connectDatabase(testDatabaseUri());
    expect(mongoose.disconnect).toHaveBeenCalledTimes(2);
    expect(connect).toHaveBeenCalledTimes(2);
  });
});
