# Registro de TDD del backend

Las evidencias contienen la salida completa de Vitest, el comando, las fechas UTC y el código de salida real. El script `backend/scripts/record-tests.js` impide sobrescribir archivos existentes. Las horas internas de Vitest corresponden al entorno local; las cabeceras indican UTC.

Se ejecutan solicitudes HTTP con Supertest y MongoDB temporal real mediante mongodb-memory-server, sin utilizar la base de datos del proyecto. Se limpia la base entre casos. Los fallos de infraestructura no se consideran un rojo funcional.

| Historia / ciclo | Evidencia roja | Resultado rojo | Evidencia verde | Resultado verde |
|---|---|---|---|---|
| HU-01: creación, precisión, CORS y entorno | [01-red.txt](HU-01/01-red.txt) | Salida 1; 83 fallos y 2 éxitos de 85 pruebas | [02-green.txt](HU-01/02-green.txt) | Salida 0; 85/85 pruebas |
| HU-02: listado completo y persistencia | [01-red.txt](HU-02/01-red.txt) | Salida 1; 5/5 fallos | [02-green.txt](HU-02/02-green.txt) | Salida 0; 5/5 pruebas |
| HU-03: pendientes por llegada | [01-red.txt](HU-03/01-red.txt) | Salida 1; 5/5 fallos | [02-green.txt](HU-03/02-green.txt) | Salida 0; 5/5 pruebas |
| HU-04: estados y concurrencia | [01-red.txt](HU-04/01-red.txt) | Salida 1; 42/42 fallos | [02-green.txt](HU-04/02-green.txt) | Salida 0; 42/42 pruebas |
| HU-05: normalización de errores y arranque | [01-red.txt](HU-05/01-red.txt) | Salida 1; 3 fallos y 17 éxitos de 20 | [02-green.txt](HU-05/02-green.txt) | Salida 0; 20/20 pruebas |
| HU-05: cuerpos comprimidos dañados | [03-red-compresion.txt](HU-05/03-red-compresion.txt) | Salida 1; 2 fallos y 18 éxitos de 20 | [04-green-compresion.txt](HU-05/04-green-compresion.txt) | Salida 0; 20/20 pruebas |
| Regresión final completa | No corresponde: ver los ciclos anteriores | — | [01-suite-completa.txt](final/01-suite-completa.txt) | Salida 0; 159/159 pruebas en 8 archivos |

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

## HU-05

- Primer rojo: las solicitudes con charset no admitido, codificación de cuerpo no admitida y URL mal codificada devolvían 500 en vez de 400. Las otras 17 pruebas pasaban, incluyendo el arranque real y la protección de errores internos.
- Primer verde: se normalizaron esos errores; pasaron las mismas 20 pruebas.
- En la revisión del parser se identificó un caso adicional de entrada inválida: gzip/deflate dañados. Se agregaron dos pruebas sin modificar las aserciones existentes. Ambas fallaron con 500; los otros 18 casos de errores seguían pasando.
- Corrección: se normalizan los errores de cliente en el propio límite del parser JSON, en lugar de enumerar solamente algunas clases de error. Los errores de otras capas siguen devolviendo 500 aunque incluyan propiedades status o code. La URL mal codificada se gestiona de forma independiente.
- Segundo verde: pasaron los mismos 20 casos de errores, incluyendo gzip y deflate. No se eliminaron ni debilitaron pruebas.
- Las pruebas de fallos internos usan marcadores ficticios y espías temporales sobre Mongoose; los casos normales utilizan MongoDB real temporal. Los espías se restauran automáticamente entre pruebas.
- La prueba de estado como arreglo es explícita para evitar que el formato parametrizado de Vitest interprete un arreglo vacío como una fila sin argumentos.
- La infraestructura de prueba exporta la URI temporal para que el proceso real del servidor use la misma base aislada. No se cambia ninguna aserción para conseguir que pase.

## Verificación final

- Inicio: 2026-12-07T23:40:48.762Z. Fin: 2026-12-07T23:41:25.719Z.
- Comando: `node scripts/record-tests.js ../docs/tdd/final/01-suite-completa.txt`, ejecutado desde backend.
- Resultado: 159 pruebas aprobadas en 8 archivos, código de salida 0, sin pruebas omitidas ni errores en stderr.
- Incluye configuración, CORS, creación, listados, todas las transiciones, solicitudes simultáneas, errores y arranque como proceso Node real.
- Las evidencias conservan los saltos de línea originales de stdout/stderr, incluidos los espacios finales o líneas vacías emitidos por el ejecutor.
- Las validaciones visuales de las cinco historias permanecen pendientes para frontend/end-to-end; estas pruebas no simulan una recarga real del navegador.
