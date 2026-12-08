# Registro de TDD del backend

Las evidencias contienen la salida completa de Vitest, el comando, las fechas UTC y el código de salida real. El script `backend/scripts/record-tests.js` impide sobrescribir archivos existentes. Las horas internas de Vitest corresponden al entorno local; las cabeceras indican UTC.

Se ejecutan solicitudes HTTP con Supertest y MongoDB temporal real mediante mongodb-memory-server, sin utilizar la base de datos del proyecto. Se limpia la base entre casos. Los fallos de infraestructura no se consideran un rojo funcional.

| Historia / ciclo | Evidencia roja | Resultado rojo | Evidencia verde | Resultado verde |
|---|---|---|---|---|
| HU-01: creación, precisión, CORS y entorno | [01-red.txt](HU-01/01-red.txt) | Salida 1; 83 fallos y 2 éxitos de 85 pruebas | [02-green.txt](HU-01/02-green.txt) | Salida 0; 85/85 pruebas |

## HU-01

- Rojo: POST devolvía 404 porque todavía no existía la ruta. Faltaban la configuración del entorno y las cabeceras/preflight CORS.
- Verde: se implementaron validaciones estrictas, selección de campos, persistencia, cálculo con big.js, conversión segura del total a Number y CORS por entorno.
- Casos: precios cero y decimales, cantidades múltiples, ítems repetidos, campos del servidor ignorados, tipos incorrectos, total inseguro, fecha, estado e identificador automáticos.
- Se mantuvieron intactas las aserciones de las pruebas entre ambas ejecuciones.
- La primera instalación descargó el binario de MongoDB 8.2.6. Se reutiliza la caché local dentro de `backend/node_modules/.cache/mongodb-memory-server`.
