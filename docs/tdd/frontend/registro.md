# Registro de TDD del frontend

Se escribieron las pruebas antes de incorporar cada comportamiento. Los archivos de prueba conservan las mismas aserciones entre rojo y verde. Los registros incluyen salida completa, comando, fechas UTC, código real de salida y SHA-256 de las pruebas disponibles en ese momento.

| Ciclo | Rojo real | Verde real |
|---|---|---|
| Servicio HTTP | [01-red](API/01-red.txt): 16 fallos | [02-green](API/02-green.txt): 16/16 |
| HU-02: listado | [01-red](HU-02/01-red.txt): 7 fallos | [02-green](HU-02/02-green.txt): 7/7 |
| HU-01: creación | [01-red](HU-01/01-red.txt): 7 fallos | [02-green](HU-01/02-green.txt): 7/7 |
| HU-05: formulario y errores | [01-red](HU-05/01-red.txt): 15 fallos | [02-green](HU-05/02-green.txt): 15/15 |
| HU-03: pendientes | [01-red](HU-03/01-red.txt): 4 fallos y 1 éxito | [02-green](HU-03/02-green.txt): 5/5 |
| HU-04: transiciones | [01-red](HU-04/01-red.txt): 8 fallos y 1 éxito | [02-green](HU-04/02-green.txt): 9/9 |

## Causas observadas

- API: las funciones iniciales señalaban que el servicio todavía no estaba implementado. El verde verifica las cuatro rutas, métodos/cuerpos, cancelación, configuración y errores.
- HU-02: faltaban selector, listado y estados de consulta.
- HU-01/HU-05: no existían los campos ni el botón de registro en pantalla. La implementación incorporó validación antes del POST, conversión explícita, mensajes y sincronización del listado.
- HU-03: la vista inicial era todos y faltaba el selector de pendientes. La preservación del orden entre estados ya funcionaba. Se incorporaron el endpoint correspondiente y la cancelación/descarte de consultas obsoletas.
- HU-04: faltaban las acciones de avance. La ausencia de acción desde entregado ya se cumplía. Se implementaron la secuencia estricta, el bloqueo por pedido, los errores y el uso de respuestas confirmadas.
- Los rojos de HU-02 y HU-03 contienen además un timeout de limpieza asociado a un mock pendiente tras fallar una expectativa. No se toma ese timeout como evidencia funcional; los fallos de elementos/consultas ausentes están identificados en las mismas ejecuciones. Los verdes no presentan ese problema y conservan las mismas pruebas.
- En las primeras cabeceras, la ruta impresa por el registrador omitía la primera letra de `tests`. Se corrigió únicamente el formato de esa etiqueta; los hashes de contenido y las salidas originales se conservaron.

Las validaciones de HU-05 se implementaron junto al formulario de HU-01. Los ciclos de Playwright se documentan en [../e2e/registro.md](../e2e/registro.md).

## Verificación final

| Verificación | Resultado comprobado | Evidencia |
|---|---|---|
| Suite completa frontend | 59/59 pruebas en 6 archivos; salida 0 | [04-suite-tras-revision-visual](final/04-suite-tras-revision-visual.txt) |
| Compilación Vite de producción | 31 módulos transformados; salida 0 | [05-compilacion-final](final/05-compilacion-final.txt) |
| Regresión del backend sin modificaciones | 159/159 pruebas en 8 archivos; salida 0 | [03-regresion-backend](final/03-regresion-backend.txt) |

Se compararon las huellas SHA-256 de los archivos actuales con ambos registros de cada ciclo: coinciden las cinco suites de historias, el servicio HTTP y los tres archivos de Playwright. Los códigos de salida de cada par son 1 en rojo y 0 en verde. No se cambiaron las pruebas para obtener los verdes.

Se conservan también la [primera suite completa](final/01-suite-completa.txt) y la [primera compilación](final/02-compilacion.txt), ambas exitosas. La revisión de la captura móvil detectó que el enlace de acceso rápido, oculto por desplazamiento, aparecía en capturas de página completa. Se cambió su ocultamiento a recorte visual, manteniéndolo accesible con teclado, y se repitieron frontend, Playwright y compilación. Los registros de las tablas corresponden a esa revisión final. El backend permaneció intacto y conserva la regresión aprobada.

La revisión de Git comprobó que no hay cambios bajo `backend/` y que no se versionan dependencias, cachés, binarios, `.env`, builds ni reportes generados. Las evidencias originales conservan íntegramente las salidas del ejecutor, incluidos los espacios o secuencias de color presentes en los rojos.
