# Al paso · Gestión de pedidos de un food truck

Proyecto académico de la opción C del Módulo Integrador del curso Fullstack. Permite registrar pedidos con uno o más ítems, consultar todos o solo pendientes y avanzar sus estados por orden.

La aplicación incluye validaciones, mensajes en español, interfaz responsive y persistencia mediante la API y MongoDB. El total se calcula exclusivamente en el servidor. La secuencia es **recibido → en preparación → listo → entregado**.

## Enlaces del proyecto

- [Frontend en producción](https://foodtruck-frontend-two.vercel.app).
- [API: consultar pedidos](https://foodtruck-backend.vercel.app/api/orders).
- [Tablero de Trello](https://trello.com/b/wSvPGPLR/food-truck-gestion-de-pedidos).

## Tecnologías

- Backend: Node.js **24.x**, JavaScript ESM, Express, Mongoose y big.js.
- Frontend: React, Vite, componentes funcionales, hooks y CSS plano.
- Pruebas: Vitest, Supertest, React Testing Library, jsdom y Playwright/Chromium. MongoDB temporal independiente para integración y end-to-end.
- Alojamiento: dos proyectos Vercel Hobby y un clúster MongoDB Atlas Free. La rama de producción es **`main`**.

## Estructura

```text
backend/       API, modelos, validaciones y pruebas
  app.js       Entrada Express exportada para Vercel
  src/server.js  Arranque del servidor local
frontend/      Interfaz React/Vite y pruebas de componentes
e2e/           Playwright y entorno temporal aislado
docs/          API, instrucciones, prompts, evidencias TDD y despliegue
```

## Ejecutar localmente

Se requiere Node 24.x, npm y una base MongoDB accesible para usar la aplicación. Las pruebas crean bases temporales y no necesitan credenciales de la base de la aplicación.

Desde la raíz, preparar el backend:

```powershell
Set-Location backend
npm.cmd ci
if (-not (Test-Path -LiteralPath .env)) { Copy-Item .env.example .env }
```

Completar `backend/.env` con `MONGODB_URI` y con el `CORS_ORIGIN` exacto que utilizará el frontend. `PORT` es el puerto local, con valor predeterminado 3000. Luego:

```powershell
npm.cmd run dev
```

En otra terminal, desde la raíz, preparar el frontend:

```powershell
Set-Location frontend
npm.cmd ci
if (-not (Test-Path -LiteralPath .env)) { Copy-Item .env.example .env }
```

Completar `frontend/.env` con `VITE_API_URL`: base del backend, sin `/api/orders` ni credenciales. Iniciar Vite:

```powershell
npm.cmd run dev
```

Abrir la dirección que informe Vite. Ese origen debe coincidir exactamente con `CORS_ORIGIN`, incluyendo el puerto. Reiniciar los procesos si cambia la configuración. `npm.cmd` evita el bloqueo de `npm.ps1` en PowerShell; en otras terminales se puede usar `npm`.

## Pruebas y compilación

| Directorio | Comando | Comprobación |
|---|---|---|
| `backend/` | `npm.cmd test` | Integración de API, arranque local, entrada Vercel y conexión a MongoDB |
| `frontend/` | `npm.cmd test` | Componentes y servicio HTTP con mocks |
| `e2e/` | `npm.cmd test` | Chromium, escritorio y móvil, API y MongoDB temporales reales |
| `frontend/` | `npm.cmd run build` | Compilación de producción en `dist/` |

Antes de la primera ejecución end-to-end, desde `e2e/`:

```powershell
npm.cmd ci
npm.cmd run install:browser
```

La primera preparación de las pruebas puede descargar MongoDB temporal. Las cachés y binarios se excluyen del repositorio. Las instrucciones completas están en [frontend](docs/frontend.md) y [API](docs/api.md).

En la preparación de despliegue se verificaron **175/175 pruebas backend**, **59/59 frontend**, **10/10 Playwright en ejecución aislada** y la compilación de producción. Se conserva también una primera ejecución Playwright con 9/10 por un error de lectura de respuesta durante una recarga. No se alteraron los tests para obtener el resultado posterior; la intermitencia queda documentada en el [registro completo](docs/tdd/despliegue/registro.md).

La incorporación posterior del diagnóstico seguro de HTTP 500 verificó **196/196 pruebas backend**, incluidas las 175 anteriores y 21 nuevas. Las evidencias de rojo, verde y regresión completa están en el [registro del diagnóstico](docs/tdd/diagnostico-produccion/registro.md). Estos resultados corresponden a sus respectivas implementaciones.

## Publicar en Atlas y Vercel

Seguir [docs/despliegue.md](docs/despliegue.md): incluye el orden de publicación, los pasos manuales exactos, las variables de entorno, CORS, seguridad, diagnósticos y pruebas de humo.

El frontend y la API se publican desde `main`. Los cambios se trabajan en ramas independientes y se revisan hacia `develop` antes de su integración manual en la rama de producción.

| Variable | Ubicación | Tipo |
|---|---|---|
| `MONGODB_URI` | Backend | Secreto de Atlas |
| `CORS_ORIGIN` | Backend | Origen estable del frontend |
| `VITE_API_URL` | Frontend | Base pública de la API, incorporada al compilar |

Los archivos `.env` están ignorados; los ejemplos no contienen credenciales. La aplicación no implementa autenticación y se presenta con datos ficticios para el alcance académico. CORS controla la lectura entre orígenes en el navegador y no constituye autorización de la API.

## Documentación y desarrollo asistido

- [Historias, interfaz y ejecución](docs/frontend.md).
- [Contratos de los cuatro endpoints](docs/api.md).
- [Despliegue y pruebas de humo](docs/despliegue.md).
- [Prompts y decisiones](docs/prompts.md).
- [Reflexión final](docs/reflexion.md).
- Evidencias TDD: [backend original](docs/tdd/registro.md), [frontend](docs/tdd/frontend/registro.md), [end-to-end](docs/tdd/e2e/registro.md) y [adaptación de despliegue](docs/tdd/despliegue/registro.md).
- [Descripciones y enlaces de Pull Requests](docs/pull-requests/indice.md).

Se utilizaron ChatGPT y Codex. Las instrucciones se conservan en [AGENTS.md](AGENTS.md) y [CLAUDE.md](CLAUDE.md). Los commits se escriben en español y las evidencias registran ejecuciones reales, sin modificar las aserciones para obtener un verde.
