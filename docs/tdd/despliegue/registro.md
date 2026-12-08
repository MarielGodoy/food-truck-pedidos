# TDD de la preparación de despliegue

Rama: `feature/despliegue`, creada desde `develop`. Producción definitiva: `main`, mediante integración manual posterior. No se instalaron dependencias ni se modificaron las pruebas existentes para obtener los resultados.

## Ciclo de adaptación

| Ejecución | Resultado | Evidencia |
|---|---|---|
| Rojo | Salida 1: 11 fallos y 5 éxitos, 16 pruebas en dos archivos | [01-red.txt](01-red.txt) |
| Verde | Salida 0: 16/16 pruebas aprobadas | [02-green.txt](02-green.txt) |

Se agregó primero una entrada Express mínima exportada, sin la conexión por solicitud, para que el rojo verificara comportamiento faltante en lugar de un módulo inexistente. Las pruebas se ejecutaron antes de implementar la adaptación y se conservaron las mismas aserciones para el verde.

### Qué falló y qué cambió

- Conexión: ocho llamadas abrían ocho intentos; no se reutilizaba la conexión activa ni se limitaba el pool. Se incorporaron una promesa compartida, un pool pequeño y liberación del intento tras éxito/error, incluyendo fallos sincrónicos. Una conexión cerrada puede reconectarse y el cierre local sigue funcionando.
- Entrada Vercel: los pedidos no esperaban la conexión y una URI ausente o un fallo de conexión no se propagaba a la respuesta de la API. Se incorporó una barrera opcional después de CORS/parser y antes de las rutas, reutilizada por la entrada Vercel. Los fallos pasan al manejador seguro existente y una solicitud posterior puede recuperarse.
- Ya pasaban la exportación sin abrir puertos, el preflight, JSON mal formado, el 404 raíz y el cierre explícito. Se conservaron esos controles.
- Los nuevos casos de la entrada ejecutan los cuatro endpoints con Supertest y MongoDB temporal real. Los fallos de conexión se provocan con espías restaurados; no se usan credenciales ni la base de la aplicación.

Las huellas SHA-256 registradas después del rojo y antes de implementar están en [00-pruebas-sha256.json](00-pruebas-sha256.json). Los archivos de prueba son `backend/tests/deployment/database.test.js` y `backend/tests/deployment/vercel.test.js`.

Los registros conservan comando, inicio/fin UTC, código de salida y salida completa. No se sobrescribieron las evidencias previas del backend, frontend ni end-to-end.

## Verificaciones completas

| Verificación | Resultado observado | Evidencia |
|---|---|---|
| Backend | Salida 0; 175/175 pruebas en 10 archivos: 159 existentes y 16 nuevas | [01-backend](final/01-backend.txt) |
| Frontend | Salida 0; 59/59 pruebas en 6 archivos | [02-frontend](final/02-frontend.txt) |
| Playwright, primera ejecución junto con otras suites | Salida 1; 9/10 pruebas | [03-playwright](final/03-playwright.txt) |
| Compilación de producción | Salida 0; 31 módulos transformados | [04-compilacion](final/04-compilacion.txt) |
| Auditoría inicial | Configuración coherente, dependencias/pruebas conservadas y sin patrones de credenciales detectados | [05-auditoria](final/05-auditoria.txt) |
| Playwright, nueva ejecución completa aislada | Salida 0; 10/10 pruebas, escritorio y móvil, sin reintentos automáticos | [06-playwright-aislado](final/06-playwright-aislado.txt) |
| Auditoría de cierre | Revisión del árbol final, historial accesible, hashes y archivos ignorados | [07-auditoria-final](final/07-auditoria-final.txt) |

### Intermitencia observada en Playwright

La primera ejecución falló en `orders.create.spec.js` al leer `response.json()` después de `page.reload()`: Chromium informó `Network.getResponseBody: No resource with given identifier found`, indicando que el cuerpo ya no estaba disponible tras navegar. El resto de los nueve escenarios aprobó, incluido el mismo flujo en móvil.

El filtro existente espera cualquier GET de pedidos y no diferencia expresamente una respuesta de refresco anterior de una respuesta iniciada por la recarga. Esto constituye una posible carrera de sincronización del test, coherente con el error observado; no se afirma haber probado una causa única a partir del mensaje. La traza local inicial fue reemplazada al iniciar la nueva suite; el registro textual completo del fallo permanece en 03-playwright.

Se volvió a ejecutar la suite completa sin concurrencia con backend/frontend, manteniendo los mismos archivos y sus hashes, y aprobó 10/10. No se añadieron reintentos, esperas artificiales ni cambios a las aserciones. Ese verde no se presenta como una corrección definitiva de la intermitencia: se conserva como limitación observada para una revisión posterior autorizada de la sincronización.

### Conservación de pruebas y seguridad

Se compararon los archivos existentes con develop normalizando CRLF/LF: permanecen iguales. Los hashes de las pruebas nuevas coinciden con la instantánea posterior al rojo. Las huellas de salidas históricas de frontend/e2e pueden diferir después de un checkout con conversión de saltos de línea; eso no implica un cambio de sus aserciones.

La auditoría contrastó manifiestos y lockfiles: únicamente cambian los metadatos Node 24.x; dependencias y versiones se conservan. Se revisaron los archivos versionados/nuevos y los blobs de texto accesibles desde las referencias Git locales buscando credenciales MongoDB, claves privadas, tokens y secretos de entorno asignados. No se detectaron coincidencias. La revisión heurística se complementó con la inspección del diff y de .gitignore; no es una certificación absoluta frente a cualquier formato posible de secreto.

Los archivos .env reales, .vercel, binarios, dependencias, cachés, reportes y builds permanecen fuera de Git. No se leyeron ni copiaron credenciales reales para producir estas pruebas.

## Pendiente externo

La rama se publica sin fusionar. La revisión hacia develop, la publicación manual del código revisado en main, la creación/configuración de Atlas y de los dos proyectos Vercel y las pruebas de humo sobre sus URLs se realizan después, según [despliegue.md](../../despliegue.md). Las pruebas locales no se presentan como una conexión verificada al clúster Atlas ni como un deployment ejecutado en Vercel.
