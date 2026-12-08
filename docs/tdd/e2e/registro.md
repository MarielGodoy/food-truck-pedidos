# Registro de TDD end-to-end

Playwright con Chromium, backend real y MongoDB temporal independiente por escenario. Las pruebas se escribieron y ejecutaron antes de incorporar cada flujo a la interfaz. No se modificaron sus aserciones entre rojo y verde.

Los ciclos iniciales se ejecutaron en escritorio. La verificación final incluye escritorio y móvil. Los registros contienen comando, fechas UTC, código real de salida y SHA-256 de los archivos de prueba.

| Ciclo | Rojo funcional | Verde |
|---|---|---|
| HU-01 y validación de HU-05 | [01-red](HU-01/01-red.txt): 2 fallos por campos/botón ausentes | [02-green](HU-01/02-green.txt): 2/2 |
| HU-02/HU-03: vistas | [01-red](HU-03/01-red.txt): 2 fallos por vista/selector ausentes | [02-green](HU-03/02-green.txt): 2/2 |
| HU-04: estados | [01-red](HU-04/01-red.txt): 1 fallo por acción/PATCH ausentes | [02-green](HU-04/02-green.txt): 1/1 |

## Infraestructura y límites

La primera preparación descargó Chromium y sus auxiliares en la caché local ignorada. Para MongoDB se aprovechó también el binario 8.2.6 ya disponible en la caché del backend, sin modificar su código. Una ejecución inicial tuvo un timeout de arranque de MongoDB y un fallo funcional; se conserva como [00-infraestructura](HU-01/00-infraestructura.txt) y no se contabiliza como el rojo funcional. Se amplió el margen de arranque del proceso temporal y se ejecutaron nuevamente los mismos escenarios antes de incorporar el formulario.

Las primeras ejecuciones muestran avisos de Node por la combinación de NO_COLOR y FORCE_COLOR. Se ajustó el entorno del registrador, sin cambiar pruebas ni resultados. Las evidencias anteriores conservan esos avisos originales.

La persistencia se comprueba mediante POST/PATCH reales, nuevas solicitudes GET observadas durante la recarga y consultas HTTP independientes. Cada transición se vuelve a leer desde la base temporal; entregado sigue en todos y deja de aparecer en pendientes. Los mocks de componentes no se usan para concluir persistencia.

La suite utiliza Vite en desarrollo. La compilación de producción se verifica por separado. Capturas y trazas locales quedan fuera de Git; las evidencias textuales permanecen versionadas.

## Verificación final

[Suite completa tras revisión visual](final/02-suite-tras-revision-visual.txt): **10/10 pruebas aprobadas**, cinco escenarios en escritorio y los mismos cinco en móvil, sin reintentos ni omisiones, código de salida 0 y stderr vacío. Se comprobaron creación y persistencia, validación previa, transiciones con recargas, vistas vacías y pendientes por llegada. También se conserva la [primera ejecución completa](final/01-suite-completa.txt), aprobada antes del ajuste visual del enlace de acceso rápido.

Las capturas finales de escritorio y móvil se inspeccionaron visualmente. Los escenarios con datos comprueban además que el ancho del documento no supera el de la pantalla. Las huellas de los tres archivos de prueba coinciden con sus registros iniciales de rojo y verde.
