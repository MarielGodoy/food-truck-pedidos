# Frontend de gestión de pedidos y pruebas end-to-end

Base: `develop`. Rama: `feature/frontend-gestion-pedidos`.

La aplicación tenía la API de pedidos completa, pero todavía no permitía operar desde una interfaz. Este cambio incorpora una pantalla React/Vite para registrar pedidos con varios ítems, consultar todos o solo pendientes y avanzar cada pedido desde recibido hasta entregado.

El formulario valida antes del envío y muestra los mensajes del backend. Los listados representan carga, vacío y errores; las acciones se bloquean durante sus solicitudes y reflejan únicamente estados confirmados por la API. La interfaz está en español y se adapta a escritorio y móvil, con CSS propio.

Todas las llamadas se concentran en `frontend/src/services/api.js` y utilizan `VITE_API_URL`. El total sigue siendo calculado exclusivamente por el servidor. El código, las dependencias y las pruebas del backend permanecen sin modificaciones.

## Validación

- Vitest y React Testing Library: 59/59 pruebas de componentes y servicio.
- Playwright con Chromium: 10/10 pruebas en escritorio y móvil contra backend y MongoDB temporales reales. Incluye creación, cada transición y persistencia al recargar.
- Compilación Vite de producción exitosa.
- Regresión del backend: 159/159 pruebas.
- Evidencias de rojo y verde con salida real y hashes de pruebas conservados. Las aserciones no se modificaron entre ciclos.
- Binarios, cachés, archivos de entorno locales, builds y reportes generados excluidos de Git.

## Revisión y ejecución

[Instrucciones y matriz de historias](../frontend.md), [TDD frontend](../tdd/frontend/registro.md), [TDD navegador](../tdd/e2e/registro.md) y [prompt/autorizaciones](../prompts.md).

Para ejecutar la aplicación, completar `frontend/.env` con la base de la API y configurar el `CORS_ORIGIN` existente del backend. Las pruebas automatizadas no requieren la base de datos de la aplicación.

La descarga y el arranque inicial de MongoDB tuvieron una demora de infraestructura, registrada por separado y resuelta. Las ejecuciones finales aprobaron sin errores. Las pruebas de navegador utilizan Vite en desarrollo; la compilación de producción se verifica por separado.
