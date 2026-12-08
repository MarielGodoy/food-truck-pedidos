# Frontend y pruebas end-to-end

Interfaz de gestión de pedidos de Al paso, correspondiente a las cinco historias del food truck. React y Vite, JavaScript ESM, componentes funcionales, hooks y CSS plano.

## Requisitos y preparación

- Node.js 24.x y npm.
- Backend instalado según [api.md](api.md).
- MongoDB accesible para usar la aplicación. Las pruebas end-to-end crean su propia base temporal y no utilizan la de la aplicación.

Desde `frontend/`, instalar las versiones del archivo de bloqueo:

```powershell
npm.cmd ci
Copy-Item .env.example .env
```

Copiar el ejemplo solamente si `.env` todavía no existe. Completar `VITE_API_URL` con la base HTTP(S) del servidor del entorno, sin `/api/orders`, consultas ni credenciales. Se admite una barra final. No existe una dirección predeterminada en el código.

Configurar el `CORS_ORIGIN` existente del backend con el origen exacto de Vite: esquema, host y puerto, sin ruta ni barra final. Usar el origen informado al iniciar el frontend. La API debe estar iniciada antes de registrar o consultar pedidos.

```powershell
npm.cmd run dev
```

Las variables `VITE_*` son públicas y se incorporan al bundle al compilar. Cuando cambia `.env`, reiniciar Vite; para producción, volver a compilar. `.env` no se versiona.

## Uso y comportamiento

- La vista inicial es **Solo pendientes**, con los pedidos recibidos, en preparación y listos, por fecha e identificador ascendentes según la API.
- **Todos los pedidos** incluye los entregados. Cada tarjeta muestra cliente, ítems, cantidades, precios unitarios, total, estado y fecha/hora local.
- El formulario permite agregar y quitar renglones antes del envío. Admite nombres repetidos y precios cero. Todos los campos son obligatorios.
- La cantidad debe ser entera y positiva. El precio debe ser finito y no negativo. Se admite coma o punto decimal, sin separadores de miles ni un límite de dos decimales. No se aceptan textos parcialmente numéricos.
- El total se obtiene exclusivamente del servidor. Los importes se muestran en pesos argentinos, conservando los decimales recibidos. Importes extremadamente pequeños conservan su notación científica.
- Las acciones siguen recibido → en preparación → listo → entregado. Solo aparece la siguiente acción válida, y el estado cambia después de la confirmación del servidor.
- Las operaciones en curso bloquean sus propios controles. Las creaciones y actualizaciones no se reintentan automáticamente.
- Los errores de campos tienen descripciones accesibles y foco en el primer campo inválido. Los mensajes `error.message` del backend se muestran en regiones de alerta, conservando su texto.
- Los listados presentan carga, vacío, datos y errores con reintento. Las respuestas obsoletas se descartan. Si falla el refresco después de una operación confirmada, se conserva el pedido confirmado y se presenta el fallo de consulta por separado.
- Al recargar, los pedidos se recuperan de la API. El frontend no almacena pedidos en localStorage.

## Organización

`src/pages/OrdersPage.jsx` coordina la pantalla. Los componentes de pedidos están en `src/components/orders/`, y los mensajes e íconos compartidos en `src/components/ui/`. `useOrderForm` administra el formulario y `useOrders` los listados y su sincronización. Las reglas de entrada, presentación y estados están en `src/utils/`.

Todas las solicitudes se concentran en `src/services/api.js`:

| Función | Método y ruta | Cuerpo |
|---|---|---|
| `createOrder` | POST `/api/orders` | `{ customerName, items }` |
| `listOrders('all')` | GET `/api/orders` | Sin cuerpo |
| `listOrders('pending')` | GET `/api/orders/pending` | Sin cuerpo |
| `updateOrderStatus` | PATCH `/api/orders/:id/status` | `{ status }` |

Se respetan `{ data }` y `{ error: { code, message } }`. El servicio conserva el código HTTP y el código de negocio en los errores y maneja fallos de red, JSON ilegible y configuración ausente.

## Pruebas de componentes y servicio

Desde `frontend/`:

```powershell
npm.cmd test
npm.cmd run test:watch
```

Vitest utiliza jsdom, React Testing Library, user-event y jest-dom. Los componentes simulan `api.js`; las pruebas del servicio simulan `fetch`. Se consultan elementos por rol, nombre accesible, etiqueta y texto. No se seleccionan elementos por clases CSS.

Para guardar otra ejecución completa sin sobrescribir evidencias:

```powershell
npm.cmd run test:record -- ../docs/tdd/frontend/final/nueva-ejecucion.txt
```

Se puede agregar un filtro de archivo al final. Cada registro incluye comando, fechas UTC, salida completa, código real de salida y huellas SHA-256 de las pruebas.

## Playwright

Desde `e2e/`:

```powershell
npm.cmd ci
npm.cmd run install:browser
npm.cmd test
```

La descarga de Chromium y sus auxiliares queda en `e2e/node_modules/.cache/ms-playwright`. La caché de MongoDB queda en `e2e/node_modules/.cache/mongodb-memory-server`. Ambas están excluidas por Git. La primera ejecución en otro equipo puede descargar el binario MongoDB 8.2.6.

Cada prueba crea MongoDB temporal, inicia el backend existente en un proceso Node y arranca Vite con `VITE_API_URL` apuntando a ese backend. Los puertos se asignan dinámicamente y el origen CORS se pasa por entorno. La fixture cierra los procesos y elimina la base temporal al terminar. No lee el `.env` del backend ni agrega rutas de prueba a la API.

La suite corre en Chromium con vistas de escritorio (1440 × 1000) y móvil (390 × 844), zona horaria de Buenos Aires y configuración regional argentina. Cada escenario tiene datos aislados. No hay reintentos automáticos de pruebas.

Opcionalmente, copiar `e2e/.env.example` a `.env` para ajustar `E2E_HOST` o `MONGOMS_VERSION`. El host debe ser de loopback. Se recomienda conservar la versión de MongoDB documentada.

```powershell
npm.cmd test -- --project=movil
npm.cmd test -- --headed
npm.cmd run test:record -- ../docs/tdd/e2e/final/nueva-ejecucion.txt
```

Playwright verifica creación con varios ítems, persistencia después de una nueva consulta al recargar, validación previa, vistas vacías, alternancia, orden cronológico, exclusión de entregados y las tres transiciones con recargas. También comprueba ausencia de desbordamiento horizontal en los flujos con datos. Los escenarios de persistencia utilizan HTTP y MongoDB reales, sin interceptar las respuestas.

Los reportes, capturas y trazas locales se generan bajo `e2e/playwright-report/` y `e2e/test-results/`, excluidos del repositorio. La salida textual de las ejecuciones y sus resultados se conserva en `docs/tdd/e2e/`.

## Compilación de producción

Completar primero `frontend/.env` con la base de la API del entorno. Desde `frontend/`:

```powershell
npm.cmd run build
npm.cmd run preview
```

La compilación genera `frontend/dist/`, ignorado por Git. `preview` permite revisar ese resultado localmente; su origen también debe estar autorizado mediante la configuración CORS del entorno. Las pruebas end-to-end utilizan el servidor de desarrollo; la compilación se comprueba por separado.

## Correspondencia con Trello

| Historia | Criterios de interfaz | Pruebas |
|---|---|---|
| HU-01 | Cliente obligatorio, al menos un ítem, nombres/cantidades/precios válidos, errores, aparición y persistencia. | `HU-01.test.jsx`, `HU-05.test.jsx`, `orders.create.spec.js`. |
| HU-02 | Cliente, ítems, total, estado, fecha, carga, vacío y fallo legible. | `HU-02.test.jsx`, `orders.views.spec.js`. |
| HU-03 | No entregados, orden por llegada, vacío y selector con los nombres solicitados. | `HU-03.test.jsx`, `orders.views.spec.js`. |
| HU-04 | Secuencia, cambio tras confirmación, errores y persistencia al recargar. | `HU-04.test.jsx`, `orders.status.spec.js`. |
| HU-05 | Bloqueo de solicitudes inválidas y mensaje visible del backend. | `HU-05.test.jsx`, `api.test.js`, `orders.create.spec.js`. |

Evidencias de esta etapa: [componentes y servicio](tdd/frontend/registro.md), [navegador](tdd/e2e/registro.md). Durante la etapa frontend se conservaron el backend y sus pruebas. La adaptación posterior para Vercel, con producción en `main`, se documenta en [despliegue.md](despliegue.md).

## Resultados verificados

Verificación final del 7 de diciembre de 2026, hora de Buenos Aires:

| Comprobación | Resultado | Registro completo |
|---|---|---|
| Frontend: componentes y servicio HTTP | 59/59 pruebas en 6 archivos | [Vitest](tdd/frontend/final/04-suite-tras-revision-visual.txt) |
| Playwright: escritorio y móvil | 10/10 pruebas, sin reintentos | [Navegador](tdd/e2e/final/02-suite-tras-revision-visual.txt) |
| Compilación de producción | Exitosa, 31 módulos transformados | [Vite](tdd/frontend/final/05-compilacion-final.txt) |
| Regresión del backend | 159/159 pruebas en 8 archivos | [Backend](tdd/frontend/final/03-regresion-backend.txt) |

Todos los comandos terminaron con código 0 y stderr vacío. Se inspeccionaron las capturas finales de escritorio y móvil. No quedaron fallos funcionales pendientes. El timeout de preparación inicial de MongoDB está documentado por separado en el registro end-to-end.
