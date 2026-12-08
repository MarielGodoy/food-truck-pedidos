# API de pedidos del food truck

Backend del Módulo Integrador, opción C. Implementado en JavaScript ESM, Express, MongoDB y Mongoose. Todos los importes se expresan en pesos argentinos.

## Preparación y ejecución

Requisitos: Node.js 24.x, npm y una instancia de MongoDB accesible para ejecutar la aplicación. Las pruebas crean una instancia temporal independiente; no requieren la base de datos real.

Desde la raíz del repositorio, en PowerShell:

```powershell
Set-Location backend
npm.cmd ci
Copy-Item .env.example .env
```

Editar el archivo local `.env` y completar las variables. El archivo no se versiona. No sobrescribir un `.env` existente al repetir la preparación.

| Variable | Uso |
|---|---|
| `MONGODB_URI` | Obligatoria. URI de la base de datos de la aplicación, suministrada por el entorno. |
| `PORT` | Puerto HTTP entero entre 1 y 65535. Predeterminado: 3000. |
| `CORS_ORIGIN` | Origen exacto del frontend, con esquema, host y puerto cuando corresponda. Vacío deshabilita CORS. |

Para Vercel y Atlas, ver [despliegue.md](despliegue.md). La entrada nativa es `backend/app.js`; `src/server.js` conserva el arranque local. En Vercel se configuran MONGODB_URI y CORS_ORIGIN como variables del proyecto backend y no se define PORT manualmente. La rama de producción definitiva es `main`.

La configuración de CORS admite HTTP o HTTPS y exige el origen canónico, sin ruta, barra final, consulta ni credenciales. No usa comodines. Cada despliegue configura sus propios valores; el código no contiene una URL fija de frontend ni de MongoDB.

```powershell
npm.cmd start
```

Para desarrollo con reinicio automático:

```powershell
npm.cmd run dev
```

Los scripts usan la carga de entorno y la observación de archivos de Node.js. El servidor también puede recibir las variables directamente desde el entorno. Si la configuración es inválida o falla el arranque, termina con código 1 y un mensaje seguro; no imprime la URI de conexión.

`npm.cmd` evita el bloqueo de `npm.ps1` de PowerShell sin cambiar políticas del sistema. En otras terminales se puede usar `npm`.

## Contrato común

La URL base depende del host y `PORT` del entorno. Las rutas de negocio comienzan con `/api/orders`.

Enviar los cuerpos con `Content-Type: application/json`. Las respuestas de negocio usan JSON:

```json
{ "data": {} }
```

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "El pedido debe contener al menos un ítem."
  }
}
```

`data` contiene un pedido para creación/actualización y un arreglo para listados. Los errores no incluyen `data`, trazas ni datos internos. Los mensajes están en español.

## Representación de un pedido

```json
{
  "id": "507f1f77bcf86cd799439011",
  "customerName": "Ana",
  "items": [
    { "name": "Hamburguesa", "quantity": 2, "unitPrice": 1500.25 },
    { "name": "Agua", "quantity": 1, "unitPrice": 800 }
  ],
  "total": 3800.5,
  "status": "recibido",
  "createdAt": "2026-12-07T20:00:00.000Z"
}
```

El identificador es una cadena hexadecimal de 24 caracteres. La fecha es ISO 8601 en UTC y se asigna en el servidor. Los ítems se guardan dentro del pedido y no tienen identificadores propios. La API no expone `_id` ni `__v`.

## Crear pedido

**POST `/api/orders`**

Cuerpo:

```json
{
  "customerName": "Ana",
  "items": [
    { "name": "Hamburguesa", "quantity": 2, "unitPrice": 1500.25 },
    { "name": "Agua", "quantity": 1, "unitPrice": 800 }
  ]
}
```

Responde **201** con `{ "data": pedido }`, usando la representación anterior.

Validaciones y reglas:

- `customerName` y el `name` de cada ítem deben ser cadenas con contenido. Se recortan los espacios de los extremos después de comprobar el tipo.
- `items` debe ser un arreglo con al menos un objeto válido.
- `quantity` debe ser un número entero mayor que cero.
- `unitPrice` debe ser un número finito mayor o igual que cero. Se admiten precios cero.
- No se admiten cadenas numéricas, valores booleanos, `null` ni otras conversiones implícitas.
- Se admiten ítems repetidos; se conservan por separado.
- El servidor genera `id`, `status: recibido`, `createdAt` y `total`.
- Se ignora cualquier `total` enviado, independientemente de su tipo. También se ignoran identificadores, estado, fecha y propiedades no previstas, incluso dentro de los ítems.
- Los pedidos se almacenan en MongoDB y pueden recuperarse mediante un listado posterior.

Errores: **400** por datos inválidos o total no representable; **500** por un fallo interno.

### Cálculo decimal y representación segura

El total se obtiene sumando cantidad × precio unitario de todos los ítems mediante big.js. No se usan sumas o multiplicaciones de punto flotante para calcularlo. Solo se convierte a `Number` el resultado final, y se guarda y devuelve como número.

La conversión debe cumplir todas estas condiciones:

1. Ser finita.
2. Si el resultado numérico es entero, ser un entero seguro de JavaScript: como máximo `Number.MAX_SAFE_INTEGER`, igual a 9007199254740991.
3. Al reconstruir el decimal a partir de la representación textual del número, coincidir exactamente con el resultado calculado por big.js.

La tercera comprobación corresponde a la representación decimal publicada en JSON; los números se almacenan internamente en formato binario. Por ejemplo, dos ítems de precios 0.1 y 0.2 producen el total numérico 0.3. Dos unidades a 1.234 producen 2.468: no se impone un límite de dos decimales ni se redondea.

Se rechazan, entre otros, un total que desborde a infinito, un entero que supere el rango seguro o la suma decimal exacta 0.3 + 0.00000000000000001, que no conserva todos sus dígitos al convertirse a número.

En esos casos se responde **400**, antes de guardar:

```json
{
  "error": {
    "code": "UNSAFE_TOTAL",
    "message": "El total no puede representarse de forma segura como número."
  }
}
```

El cálculo parte de los valores numéricos obtenidos al interpretar el JSON en Node.js. La API recibe números, por lo que no recupera dígitos que ya se hayan perdido al representar un valor de entrada como `Number`.

No se contemplan descuentos, impuestos, recargos ni límites adicionales de negocio.

## Listar todos los pedidos

**GET `/api/orders`**

Sin cuerpo ni filtros adicionales. Responde **200**:

```json
{
  "data": [
    {
      "id": "507f1f77bcf86cd799439011",
      "customerName": "Ana",
      "items": [{ "name": "Hamburguesa", "quantity": 2, "unitPrice": 1500.25 }],
      "total": 3000.5,
      "status": "recibido",
      "createdAt": "2026-12-07T20:00:00.000Z"
    }
  ]
}
```

Incluye todos los estados. Ordena por fecha de creación ascendente y, cuando coincide, por identificador ascendente. No incorpora paginación ni filtros por parámetros de consulta.

Si no hay pedidos, responde **200** con `{ "data": [] }`. Ante un error interno, responde **500**.

## Listar pedidos pendientes

**GET `/api/orders/pending`**

Sin cuerpo. Responde **200** con el mismo formato de arreglo y representación del listado general.

Incluye todos los pedidos cuyo estado sea distinto de `entregado`: `recibido`, `en preparación` y `listo`. Mantiene el orden por fecha de creación e identificador, sin agrupar por estado.

Sin pendientes, responde **200** con `{ "data": [] }`. Ante un error interno, responde **500**.

## Actualizar estado

**PATCH `/api/orders/:id/status`**

Cuerpo, para un pedido recibido:

```json
{ "status": "en preparación" }
```

Responde **200** con `{ "data": pedidoActualizado }`. Solamente cambia `status`; se ignoran los demás campos enviados. La fecha de creación permanece igual.

La secuencia exacta es:

**recibido → en preparación → listo → entregado**

Los valores contienen los espacios y la tilde indicados. No se aceptan alias como `en_preparacion`. Se rechazan saltos, retrocesos, repeticiones y cualquier cambio desde entregado. Los rechazos no modifican el pedido.

El formato del ID se valida antes de consultar MongoDB. Se admiten caracteres hexadecimales en mayúsculas o minúsculas. Para un ID válido y un estado conocido, si no existe el pedido, la respuesta es 404; los errores de estructura o de estado desconocido se detectan previamente.

La actualización filtra simultáneamente por identificador y estado predecesor y cambia el estado con `findOneAndUpdate`, sin upsert. Dos solicitudes concurrentes hacia el mismo siguiente estado producen una actualización exitosa y el resto reciben 400. Solicitudes hacia estados distintos pueden prosperar si cada una encuentra su predecesor al ejecutarse; nunca se omiten estados.

Errores: **400** por ID inválido, cuerpo inválido o transición incorrecta; **404** por pedido inexistente; **500** por fallo interno.

## Códigos de error

| HTTP | `error.code` | Situación |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Datos inválidos, cuerpo ausente o no válido, JSON mal formado, charset/codificación no admitidos, compresión dañada o URL mal codificada. |
| 400 | `INVALID_ID` | ID con formato distinto de 24 caracteres hexadecimales. |
| 400 | `INVALID_TRANSITION` | Estado desconocido o transición no permitida. |
| 400 | `UNSAFE_TOTAL` | El total decimal no puede convertirse de forma segura a número. |
| 404 | `ORDER_NOT_FOUND` | Pedido inexistente. |
| 404 | `ROUTE_NOT_FOUND` | Ruta inexistente. |
| 500 | `INTERNAL_ERROR` | Fallo inesperado. |

Un error inesperado responde siempre:

```json
{
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "Ocurrió un error interno del servidor."
  }
}
```

Los errores de entrada del parser se normalizan en su propio middleware. Un fallo interno de otra capa no se clasifica como error del cliente por contener una propiedad `status` o `code`.

## CORS e integración con frontend

La coincidencia con `CORS_ORIGIN` habilita `Access-Control-Allow-Origin` para ese origen y `Vary: Origin`. Las respuestas de error también conservan las cabeceras para que el frontend pueda leer `error.message`.

Los métodos de negocio habilitados son GET, POST y PATCH. Se admite `Content-Type` en las solicitudes del frontend. Los preflight OPTIONS del origen permitido responden **204 sin cuerpo**; esta respuesta técnica no utiliza `{ data }`.

Un origen diferente no recibe permiso de lectura CORS. Las solicitudes sin `Origin` funcionan normalmente. CORS depende del navegador y no constituye autenticación ni autorización.

## Pruebas y evidencias

Desde `backend/`:

```powershell
npm.cmd test
npm.cmd run test:watch
```

Las pruebas utilizan Vitest, Supertest y MongoDB temporal real mediante mongodb-memory-server. No leen la URI de la aplicación ni cargan `.env`; cada archivo dispone de una instancia aislada y se limpian sus colecciones entre casos. Las suites se ejecutan en secuencia y la concurrencia HTTP se provoca explícitamente dentro de las pruebas de estados.

La primera instalación o ejecución puede descargar el binario de MongoDB. La caché utilizada por las pruebas queda dentro de `backend/node_modules/.cache/mongodb-memory-server`. La prueba de arranque inicia y cierra un proceso Node real con MongoDB temporal.

Para conservar una nueva ejecución sin sobrescribir evidencia existente:

```powershell
npm.cmd run test:record -- ../docs/tdd/final/nueva-ejecucion.txt
```

También puede agregarse el nombre de un archivo de prueba al final del comando. El registro contiene salida completa, comando, fechas UTC y código real de salida. Los ciclos rojo/verde están en [tdd/registro.md](tdd/registro.md).

## Correspondencia con las historias

| Historia | Criterios de backend cubiertos | Pruebas |
|---|---|---|
| HU-01 | Datos estrictos, total calculado e ignorado si lo envía el cliente, representación numérica segura, estado/fecha/ID automáticos, respuesta 201 y persistencia. | `orders.create.test.js`; recuperación en `orders.list.test.js`. |
| HU-02 | Datos completos de todos los pedidos, orden por llegada, arreglo vacío, respuesta 200 estándar. | `orders.list.test.js`. |
| HU-03 | Tres estados pendientes, exclusión de entregados, orden cronológico y arreglo vacío. | `orders.pending.test.js`; salida de pendientes al entregar en `orders.status.test.js`. |
| HU-04 | Secuencia estricta, todas las transiciones válidas/prohibidas, ID inválido, inexistencia, persistencia y concurrencia atómica. | `orders.status.test.js`. |
| HU-05 | Validaciones, códigos y estructura uniforme, mensajes en español y errores internos sin detalles sensibles. | `errors.test.js` y casos inválidos de creación/estados. |
| Configuración transversal | Variables de entorno, cabeceras/preflight CORS y arranque real del servidor. | `config.test.js`, `cors.test.js`, `server.test.js`. |

## Frontend y end-to-end

La interfaz React/Vite integra estos cuatro endpoints sin cambios en sus contratos. Incluye el formulario, validación previa, mensajes de la API, estados de carga/vacío/error, vistas "Solo pendientes" y "Todos los pedidos" y acciones secuenciales de estado.

Las pruebas de componentes utilizan mocks. Playwright comprueba los flujos de creación y estados con backend y MongoDB temporales reales, incluyendo nuevas consultas HTTP al recargar el navegador. Las pruebas originales del backend siguen verificando la persistencia mediante la base temporal, nuevas solicitudes e instancias HTTP.

Configuración, ejecución, correspondencia con Trello y evidencias en [frontend.md](frontend.md).

## Ramas y Pull Requests

Las ramas se preparan como PRs encadenados, en orden HU-01 a HU-05. HU-01 tiene base `develop`; las siguientes tienen como base la historia anterior. Las descripciones están en [pull-requests/indice.md](pull-requests/indice.md). Al integrar en orden se debe actualizar la base del siguiente PR a `develop` según corresponda.

No se incorporan autenticación, catálogo, edición, eliminación, cancelación, filtros adicionales, paginación ni CI/CD.
