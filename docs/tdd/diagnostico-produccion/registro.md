# TDD del diagnóstico seguro de producción

Rama `fix/diagnostico-produccion`, creada desde origin/develop actualizado. Se comprobó que el árbol de código coincidía con origin/main publicado, aunque main tenía un commit adicional de integración. Los commits y árboles se conservan en [00-base-y-pruebas.json](00-base-y-pruebas.json).

| Ciclo | Resultado real | Evidencia |
|---|---|---|
| Rojo | Salida 1; 19 fallos y 2 éxitos entre 21 pruebas | [01-red.txt](01-red.txt) |
| Verde | Salida 0; las mismas 21 pruebas aprobadas | [02-green.txt](02-green.txt) |
| Regresión completa | Salida 0; 196/196 pruebas en 11 archivos | [03-backend-completo.txt](03-backend-completo.txt) |
| Revisión final | Base sincronizada, hash conservado, dependencias y pruebas anteriores intactas, sin coincidencias sensibles con los patrones revisados | [04-auditoria.txt](04-auditoria.txt) |

El rojo verificó que faltaban el registro y sus categorías, sin errores de importación. Ya se cumplían la ausencia de logs para preflight/errores esperados y solicitudes exitosas. No se modificaron aserciones para obtener el verde; el hash del archivo nuevo se registró después del rojo y antes de implementar.

La regresión completa conserva las 175 pruebas existentes y suma las 21 nuevas. Los eventos backend_error que aparecen en STDERR corresponden a fallos internos simulados por pruebas anteriores; la ejecución terminó correctamente. No se instalaron dependencias ni se modificaron manifiestos o archivos de bloqueo.

## Alcance y privacidad

- Solo tres archivos de producción: entrada Vercel, helper de diagnóstico y manejador de errores.
- HTTP 500, cuerpo genérico, CORS y demás comportamientos conservados.
- Categorías para configuración, URI, autenticación, permisos, DNS, TLS, selección de servidor y otros errores.
- Listas permitidas para tipo y código; mensajes/stack/cause, credenciales y datos de solicitudes nunca se serializan.
- Pruebas con marcadores y URI construida de uso ficticio, causas cíclicas y datos de autorización/cuerpo/query, sin credenciales reales ni conexión a Atlas.
- Una falla de console.error no cambia el HTTP 500. No se registran solicitudes exitosas ni errores esperados de cliente.
- Las pruebas usan MongoDB temporal y espías restaurados. Los registros simulados que emiten pruebas originales corresponden a fallos esperados provocados por esas pruebas.

## Uso después de publicar

Integrar y publicar el cambio en main requiere revisión manual; esta rama se publica sin fusionar. El deployment debe contener la corrección para que sus nuevas solicitudes generen backend_error en Runtime Logs. La causa real de la cuenta de producción se determina al leer ese registro; no se afirma haberla corregido por instrumentar el código.

Guía de categorías y pasos de diagnóstico en [despliegue.md](../../despliegue.md#11-diagnóstico-interno-seguro-de-http-500).
