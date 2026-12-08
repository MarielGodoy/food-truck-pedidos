import { describe, expect, it } from 'vitest';
import { readConfig } from '../src/config/env.js';

const base = { MONGODB_URI: 'mongodb://127.0.0.1:27017/food-truck-test' };
describe('Configuración del entorno', () => {
  it('lee MongoDB, puerto y origen desde el entorno', () => {
    expect(readConfig({ ...base, PORT: '4000', CORS_ORIGIN: 'http://localhost:5173' })).toEqual({
      mongoUri: base.MONGODB_URI, port: 4000, corsOrigin: 'http://localhost:5173',
    });
  });
  it('usa puerto 3000 y CORS deshabilitado si no se especifican', () => {
    expect(readConfig(base)).toEqual({ mongoUri: base.MONGODB_URI, port: 3000, corsOrigin: '' });
  });
  it.each([undefined, '', '  '])('rechaza MONGODB_URI ausente o vacía: %j', (MONGODB_URI) => {
    expect(() => readConfig({ MONGODB_URI })).toThrow('MONGODB_URI');
  });
  it.each(['abc', '1.5', '0', '-1', '65536', '3000extra'])('rechaza el puerto inválido %s', (PORT) => {
    expect(() => readConfig({ ...base, PORT })).toThrow('PORT');
  });
  it.each(['*', 'texto', 'null', 'file:///archivo', 'https://example.com/ruta', 'https://example.com?x=1', 'https://user:pass@example.com', 'https://example.com/'])
    ('rechaza CORS_ORIGIN que no sea un origen HTTP exacto: %s', (CORS_ORIGIN) => {
      expect(() => readConfig({ ...base, CORS_ORIGIN })).toThrow('CORS_ORIGIN');
    });
});
