# Registro de TDD del backend

Las evidencias contienen la salida completa de Vitest, el comando, las fechas UTC y el código de salida real. El script `backend/scripts/record-tests.js` impide sobrescribir archivos existentes. Las horas internas de Vitest corresponden al entorno local; las cabeceras indican UTC.

Se ejecutan solicitudes HTTP con Supertest y MongoDB temporal real mediante mongodb-memory-server, sin utilizar la base de datos del proyecto. Se limpia la base entre casos. Los fallos de infraestructura no se consideran un rojo funcional.

| Historia / ciclo | Evidencia roja | Resultado rojo | Evidencia verde | Resultado verde |
|---|---|---|---|---|
| HU-01: creación, precisión, CORS y entorno | [01-red.txt](HU-01/01-red.txt) | Salida 1; 83 fallos y 2 éxitos de 85 pruebas | [02-green.txt](HU-01/02-green.txt) | Salida 0; 85/85 pruebas |
| HU-02: listado completo y persistencia | [01-red.txt](HU-02/01-red.txt) | Salida 1; 5/5 fallos | [02-green.txt](HU-02/02-green.txt) | Salida 0; 5/5 pruebas |
| HU-03: pendientes por llegada | [01-red.txt](HU-03/01-red.txt) | Salida 1; 5/5 fallos | [02-green.txt](HU-03/02-green.txt) | Salida 0; 5/5 pruebas |
| HU-04: estados y concurrencia | [01-red.txt](HU-04/01-red.txt) | Salida 1; 42/42 fallos | [02-green.txt](HU-04/02-green.txt) | Salida 0; 42/42 pruebas |

## HU-01

- Rojo: POST devolvía 404 porque todavía no existía la ruta. Faltaban la configuración del entorno y las cabeceras/preflight CORS.
- Verde: se implementaron validaciones estrictas, selección de campos, persistencia, cálculo con big.js, conversión segura del total a Number y CORS por entorno.
- Casos: precios cero y decimales, cantidades múltiples, ítems repetidos, campos del servidor ignorados, tipos incorrectos, total inseguro, fecha, estado e identificador automáticos.
- Se mantuvieron intactas las aserciones de las pruebas entre ambas ejecuciones.
- La primera instalación descargó el binario de MongoDB 8.2.6. Se reutiliza la caché local dentro de `backend/node_modules/.cache/mongodb-memory-server`.

## HU-02

- Rojo: GET /api/orders devolvía 404 en las cinco pruebas, porque aún no existía el listado.
- Verde: consulta de todos los pedidos con orden por createdAt e identificador, respuesta estándar y recuperación desde una nueva instancia de Express conectada a la misma base.
- No se cambiaron los tests entre rojo y verde.

## HU-03

- Rojo: GET /api/orders/pending devolvía 404 en los cinco casos.
- Verde: consulta de pedidos distintos de entregado, orden por fecha e identificador y arreglo vacío si no quedan pendientes.
- Se verificaron los tres estados pendientes, la exclusión de entregados y el orden entre estados distintos. No se modificaron los tests.

## HU-04

- Rojo: faltaba PATCH /api/orders/:id/status; las 42 pruebas detectaron respuestas o resultados distintos del contrato.
- Verde: validación previa del ID y del estado, actualización condicional por ID y predecesor, distinción entre pedido inexistente y transición inválida.
- Se verificaron las tres transiciones válidas y las trece combinaciones prohibidas entre estados conocidos, los estados desconocidos, tipos inválidos y campos ignorados.
- En cada transición válida se enviaron ocho solicitudes simultáneas: una devolvió 200 y siete devolvieron 400. También se comprobaron solicitudes concurrentes hacia estados diferentes y persistencia de la secuencia completa.
- No se modificaron las pruebas entre ambas ejecuciones.
