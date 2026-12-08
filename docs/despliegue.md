# Despliegue académico en MongoDB Atlas y Vercel

Objetivo: publicar la API Express y la interfaz React/Vite en dos proyectos gratuitos Vercel Hobby, con datos persistentes en MongoDB Atlas Free. No requiere dependencias nuevas, CLI de Vercel, dominio pago ni funcionalidades adicionales.

**La rama de producción definitiva es `main` en ambos proyectos.** `feature/despliegue` es una rama de preparación y `develop` es la rama de integración. Los archivos de este cambio no fusionan ramas ni crean recursos en cuentas externas. La conexión real con Atlas y las pruebas sobre las URLs publicadas se completan manualmente siguiendo este documento.

## 1. Preparación implementada

| Archivo | Responsabilidad |
|---|---|
| `backend/app.js` | Entrada nativa Express para Vercel, exportada por defecto, sin abrir puertos ni terminar el proceso |
| `backend/src/app.js` | Fábrica de la API compartida; ejecuta la conexión opcional después de CORS y del parser, antes de las rutas de pedidos |
| `backend/src/config/db.js` | Reutiliza la conexión activa, comparte el intento concurrente y permite recuperarse de un fallo |
| `backend/src/server.js` | Conserva el arranque, mensajes y cierre del servidor local |
| `backend/vercel.json` | Preset `express`; instalación `npm ci --omit=dev` |
| `frontend/vercel.json` | Preset `vite`; instalación `npm ci`, build `npm run build`, salida `dist` |
| Paquetes y archivos de bloqueo | Node `24.x`, sin cambiar versiones ni incorporar dependencias |

Vercel admite una aplicación Express exportada desde `app.js` en la raíz del proyecto. Con Root Directory `backend`, la entrada es `backend/app.js`. Todas las rutas existentes conservan su prefijo `/api/orders`; el despliegue usa el soporte nativo sin reglas que reescriban ese prefijo. [Express en Vercel](https://vercel.com/docs/frameworks/backend/express).

La conexión se inicia al atender una operación de pedidos. Un preflight OPTIONS o un error de JSON mal formado puede resolverse sin MongoDB. Las solicitudes concurrentes comparten una promesa hasta que finaliza el intento; una conexión activa se reutiliza y un intento fallido se libera para permitir el siguiente. Los errores mantienen el JSON seguro y las cabeceras CORS existentes.

El pool utiliza `maxPoolSize: 5`, `minPoolSize: 0` y `serverSelectionTimeoutMS: 5000`. No se desconecta al finalizar cada solicitud. Cada instancia de Vercel conserva su propio estado: el pool no representa un límite global para todas las instancias y el driver puede abrir conexiones adicionales de monitoreo.

Node se fija en `24.x` porque el rango anterior `>=24` permitía seleccionar una versión mayor. El panel de Vercel también debe mostrar Node 24.x. [Versiones admitidas y prioridad de engines](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions).

## 2. Integración manual de Git antes de publicar

1. Revisar el PR `feature/despliegue` → `develop` y aprobarlo cuando corresponda.
2. Integrar ese PR manualmente; este trabajo no lo fusiona.
3. Preparar y revisar la publicación de `develop` → `main`.
4. Después de esa integración autorizada, comprobar que `main` contiene `backend/app.js`, ambos `vercel.json`, el frontend completo y este documento.
5. Crear o actualizar los proyectos Vercel desde ese código de `main`.

No importar una versión antigua de `main` esperando que ya contenga la aplicación completa. Tampoco cambiar Production a `develop` para evitar el paso de revisión. No se eliminan ramas.

## 3. Variables por proyecto

| Variable | Proyecto | Entorno inicial | Tipo y contenido |
|---|---|---|---|
| `MONGODB_URI` | Backend | Production | **Secret**: URI SRV de Atlas, con usuario, contraseña codificada y base de la aplicación |
| `CORS_ORIGIN` | Backend | Production | **Config**: origen HTTPS exacto del dominio estable del frontend, sin ruta, consulta ni barra final |
| `VITE_API_URL` | Frontend | Production | **Config**: base HTTPS del dominio estable del backend, sin `/api/orders` |
| `PORT` | Solo ejecución local | Development local | Puerto del servidor local; no cargar manualmente en Vercel |

Guardar `MONGODB_URI` solo en el proyecto backend. No usar prefijos `VITE_` para secretos: Vite incorpora esas variables al JavaScript público durante la compilación. Cambiar `VITE_API_URL` requiere volver a compilar/desplegar el frontend. Cambiar variables del backend requiere un nuevo despliegue para que las instancias utilicen sus valores.

En Vercel, abrir el proyecto → Settings → Environment Variables → Add Environment Variable. Elegir **Secret** para `MONGODB_URI`, cargar el valor directamente allí, seleccionar **Production** y guardar. Para las dos direcciones públicas utilizar Config. Si el panel conserva el nombre anterior Sensitive, corresponde al tratamiento de secretos. [Variables Config y Secret](https://vercel.com/docs/environment-variables/sensitive-environment-variables), [entorno público de Vite](https://vite.dev/guide/env-and-mode).

## 4. MongoDB Atlas: pasos manuales exactos

1. Crear una cuenta en MongoDB Atlas e ingresar al panel.
2. Crear un proyecto exclusivo para este trabajo académico.
3. Elegir **Build a Database / Create Cluster** y seleccionar **Free**, antes denominado M0. Confirmar el nivel gratuito antes de crear el clúster.
4. Elegir un proveedor y una región habilitados para Free. Una opción sencilla es AWS en Northern Virginia si aparece disponible; ubicar luego la función Vercel cerca de esa región. Conservar los valores gratuitos del resto de la configuración.
5. En **Security → Database Access**, o en la sección equivalente **Database & Network Access → Database Users**, crear un usuario exclusivo para la aplicación. Ese usuario es distinto de la cuenta de acceso al panel Atlas.
6. Generar una contraseña fuerte y guardarla en un gestor. En los privilegios específicos seleccionar el rol `readWrite` sobre la base `food_truck`. Evitar permisos administrativos o escritura sobre todas las bases. Si se ofrecen permisos de clúster específicos, restringirlos a este clúster.
7. En **Network Access → IP Access List**, agregar `0.0.0.0/0` mediante **Allow Access from Anywhere** para la conexión desde Vercel Hobby. Confirmar el aviso y esperar a que se aplique.
8. En el clúster, abrir **Connect → Drivers**, elegir Node.js y copiar la URI `mongodb+srv` generada por Atlas.
9. Completar el usuario, la contraseña y el nombre `food_truck` en la ruta de la URI antes de `?`. Mantener las opciones y TLS provistos por Atlas. Codificar los caracteres reservados de usuario/contraseña como corresponde a una URI; evitar codificar una contraseña dos veces.
10. Cargar esa URI directamente como `MONGODB_URI` del backend Vercel. No pegarla en un issue, PR, captura ni chat. Mongoose gestiona la creación de la colección; comprobar la base `food_truck` y la colección `orders` desde Data Explorer después de la primera operación.

Vercel Hobby utiliza IP de salida dinámicas. Para esta solución gratuita, `0.0.0.0/0` amplía el acceso de red a cualquier IP, mientras que MongoDB sigue exigiendo las credenciales del usuario de base. No es un permiso de acceso anónimo. Se acepta para el clúster de demostración con TLS, credenciales fuertes, privilegios limitados y datos ficticios. Las IP estáticas de Vercel son una opción paga; no forman parte de este despliegue. [Atlas y Vercel](https://www.mongodb.com/docs/atlas/reference/partner-integrations/vercel/), [conectividad de salida](https://vercel.com/academy/optimize-your-vercel-account/backend-egress).

Atlas Free tiene límites de almacenamiento y conexiones y puede pausarse después de 30 días de inactividad sin conexiones. Antes de presentar el trabajo, comprobar en Atlas que el clúster esté activo y reanudarlo si corresponde. [Límites de Free](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/).

## 5. Vercel: publicar primero el backend

Realizar estos pasos después de que el código revisado esté en `main`:

1. Crear una cuenta personal **Hobby**, ingresar al panel y conectar GitHub.
2. Elegir **Add New / Create New → Project** e importar `MarielGodoy/food-truck-pedidos`.
3. Elegir un nombre para el proyecto de API, disponible en tu cuenta.
4. En **Root Directory → Edit**, seleccionar **`backend`**. No seleccionar la raíz del repositorio.
5. Confirmar **Framework Preset: Express** y **Node.js Version: 24.x**. `backend/vercel.json` ya configura la instalación `npm ci --omit=dev`. No agregar un build de frontend, un directorio `dist` ni un Start Command persistente al backend; la integración nativa construye su función Express.
6. Agregar **`MONGODB_URI`** como Secret para **Production**. Durante esta preparación, `CORS_ORIGIN` puede quedar ausente/vacío hasta conocer el dominio del frontend.
7. Pulsar **Deploy**. Confirmar en los detalles del deployment que **Source** corresponde a `main` y al commit revisado.
8. En **Settings → Environments → Production → Branch Tracking**, confirmar **`main`** y guardar si fuera necesario. Vercel normalmente selecciona main cuando existe, pero debe verificarse en cada proyecto. [Production branch](https://vercel.com/docs/git#production-branch).
9. En **Settings → Functions / Function Region**, si el panel permite elegirla, seleccionar una región cercana al clúster Atlas. Para Atlas en Northern Virginia, `iad1` es una opción correspondiente. No habilitar complementos pagos para esta demostración.
10. Copiar el dominio estable del proyecto que figure en **Settings → Domains**. Usar su base HTTPS como valor futuro de `VITE_API_URL`; no usar la URL variable de un commit o de Preview.
11. Abrir la base de la API seguida de `/api/orders`. Debe devolver HTTP 200 y `{ "data": [...] }`, inicialmente posiblemente vacío.

La raíz `/` del backend responde 404 JSON por diseño. No existe un endpoint de health nuevo; comprobar `/api/orders`.

Si Vercel muestra una pantalla de acceso en lugar del JSON, revisar **Settings → Deployment Protection**. Para esta demo, la URL de **Production** de la API debe ser accesible desde el navegador del frontend sin sesión Vercel. Mantener la protección de Preview si se desea. No exponer secretos de bypass en el frontend.

El primer deployment de un proyecto Vercel usa Production, incluso si se inicia desde otra rama; por eso se publica después de preparar `main` y se cargan las variables en Production. [Entornos y primer deployment](https://vercel.com/docs/deployments/environments).

## 6. Vercel: publicar el frontend y cerrar CORS

1. Desde el panel crear **otro Project**, importando el mismo repositorio.
2. Elegir un nombre para el proyecto de interfaz.
3. Seleccionar **Root Directory: `frontend`**, **Framework Preset: Vite** y **Node.js Version: 24.x**.
4. Confirmar la configuración versionada: instalación `npm ci`, build `npm run build` y salida `dist`.
5. Agregar **`VITE_API_URL`** como Config en **Production**, usando la base HTTPS estable del backend obtenida antes, sin `/api/orders`, credenciales ni comillas adicionales.
6. Pulsar **Deploy** y verificar que Source corresponde a `main` y al commit revisado.
7. En **Settings → Environments → Production → Branch Tracking**, confirmar **`main`**.
8. Copiar el origen HTTPS estable del frontend desde **Settings → Domains**. Usar solo esquema y host, sin ruta ni barra final.
9. Volver al proyecto backend → **Settings → Environment Variables**. Agregar/actualizar **`CORS_ORIGIN`**, Config de Production, con ese origen exacto.
10. En **Deployments** del backend, abrir el último deployment de Production correspondiente a `main`, elegir **Redeploy** y confirmar el nuevo despliegue. Esto aplica el nuevo origen CORS.
11. Abrir el dominio estable del frontend y completar las pruebas de humo de la sección siguiente.

Un cambio de dominio del frontend requiere actualizar `CORS_ORIGIN` y desplegar nuevamente el backend. Un cambio de base de la API requiere actualizar `VITE_API_URL` y reconstruir/desplegar el frontend.

Los valores de Production no se copian automáticamente a las previews. El CORS actual admite un único origen exacto y las URLs variables de Preview no coincidirán. Esta entrega se verifica en los dos dominios estables de Production. No asignar la URI productiva a todas las previews ni ampliar CORS a `*` para resolver esa diferencia.

## 7. Pruebas de humo posteriores al despliegue

Estos pasos escriben pedidos ficticios en la base de demostración. No ejecutar la suite aislada de integración contra la URI de Atlas ni borrar datos para reiniciar la prueba. La aplicación no incorpora eliminación de pedidos.

### Comprobación HTTP y CORS desde PowerShell

Ingresar solo las direcciones públicas, sin credenciales:

```powershell
$apiBase = (Read-Host 'Base HTTPS estable del backend').Trim().TrimEnd('/')
$frontendOrigin = (Read-Host 'Origen HTTPS estable del frontend').Trim().TrimEnd('/')
Invoke-RestMethod -Uri "$apiBase/api/orders" -Method Get
Invoke-RestMethod -Uri "$apiBase/api/orders/pending" -Method Get
$preflight = Invoke-WebRequest -UseBasicParsing -Uri "$apiBase/api/orders" -Method Options -Headers @{ Origin = $frontendOrigin; 'Access-Control-Request-Method' = 'POST'; 'Access-Control-Request-Headers' = 'Content-Type' }
$preflight.StatusCode
$preflight.Headers['Access-Control-Allow-Origin']
```

Esperar datos JSON en ambos GET, código **204** en el preflight y un `Access-Control-Allow-Origin` exactamente igual a `$frontendOrigin`.

### Comprobación en el navegador

1. Abrir la URL estable del frontend en una ventana nueva y revisar que no aparezca el error de configuración/conexión.
2. Crear un pedido para `Prueba de despliegue` con dos ítems: una unidad a `0,1` y otra unidad a `0,2`. En Red/Network del navegador, comprobar POST `/api/orders` con **201**, total numérico **0.3**, estado **recibido**, identificador y fecha asignados por el servidor.
3. Comprobar que aparece en el listado y que el total visible es `$ 0,30`. Anotar su identificador.
4. Recargar la página. Comprobar el GET de la API y que el mismo pedido sigue visible.
5. Alternar **Solo pendientes** y **Todos los pedidos**. El pedido debe aparecer y respetar el orden de llegada.
6. Pulsar **Iniciar preparación**. Esperar PATCH **200** y el nuevo estado. Recargar y comprobar que sigue en preparación.
7. Pulsar **Marcar como listo**. Repetir la comprobación de PATCH **200** y persistencia al recargar.
8. Pulsar **Marcar como entregado**. Comprobar PATCH **200**, salida de pendientes y permanencia en todos. Recargar y volver a elegir Todos: debe seguir entregado, sin una nueva acción de avance.
9. En un formulario nuevo, enviar campos vacíos y una cantidad inválida. Deben mostrarse mensajes y no salir un POST inválido desde el formulario.
10. Revisar Console/Network: ausencia de errores CORS, contenido mixto HTTP/HTTPS, páginas de login interpuestas y credenciales en respuestas.

Para comprobar además el rechazo del backend con los comandos HTTP habituales, enviar un POST con cliente vacío: esperar **400**, `VALIDATION_ERROR` y mensaje en español. En un pedido recibido, solicitar directamente `listo`: esperar **400**, `INVALID_TRANSITION` y estado sin cambios. Un origen diferente no debe recibir permiso CORS de lectura. Las pruebas de regresión locales cubren también estos casos sin depender del despliegue externo.

### Registro de la prueba manual

Guardar en un registro de revisión la fecha, commit desplegado, dominios públicos, códigos HTTP y resultado de creación/recargas/transiciones. Usar capturas sin credenciales y sin abrir la variable Secret. Las pruebas de humo sobre Atlas/Vercel quedan pendientes hasta que se creen los recursos y se ejecute este procedimiento; no se presentan como aprobadas por las pruebas locales.

## 8. Diagnóstico rápido

| Síntoma | Revisar |
|---|---|
| Error 500 en la API | Secret `MONGODB_URI` de Production, usuario/contraseña/base, codificación, clúster activo y lista de acceso de red; mirar Runtime Logs sin imprimir la URI |
| 404 en `/api/orders` | Root Directory `backend`, preset Express, entrada `app.js`, código correcto en main y URL estable de API |
| 404 solamente en `/` del backend | Es el comportamiento esperado; usar `/api/orders` |
| La API funciona directa pero el frontend falla | Coincidencia exacta de CORS_ORIGIN, redeploy backend y esquema HTTPS |
| El frontend llama a una API vieja | VITE_API_URL en Production, rebuild/redeploy del frontend y pestaña Network |
| Se recibe HTML/login en lugar de JSON | Deployment Protection y uso de dominios de Production |
| Falla una Preview | Variables del entorno Preview y origen diferente; no asumir que usa Production |
| Se intenta usar Node 26 | engines 24.x del commit correcto, Node 24.x en el panel y nuevo deployment |
| Falla antes de compilar | main todavía no tiene la entrega completa, raíz incorrecta o archivo de bloqueo incoherente |

## 9. Credenciales, costos y alcance

- Los ejemplos tienen campos de secretos vacíos. `.env`, `.env.*` locales, `.vercel/`, dependencias, cachés, binarios, builds y reportes generados están ignorados por Git.
- MONGODB_URI es un secreto del backend. CORS_ORIGIN y VITE_API_URL son configuración pública. No registrar el entorno completo ni la URI en logs; si se expone, rotar la contraseña de Atlas, actualizar el secreto y volver a desplegar el backend.
- La API no implementa autenticación. CORS no impide solicitudes directas de terceros. Usar datos ficticios y mantener el despliegue dentro del alcance académico; no se agrega autenticación como parte de esta preparación.
- Elegir Vercel Hobby y Atlas Free. No habilitar pruebas Pro, clústeres pagos, dominios comprados, IP estáticas ni complementos pagos para seguir este procedimiento. Los planes gratuitos tienen cuotas y no garantizan disponibilidad ilimitada. Hobby corresponde al uso personal no comercial. [Planes Vercel](https://vercel.com/pricing), [Atlas Free](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/).
- El repositorio no almacena URLs reales de despliegue en el código. Cada entorno aporta sus propios valores. El campo `$schema` de los archivos vercel.json referencia la documentación de configuración, no una URL de negocio.

## 10. Validación local y evidencias

La adaptación utiliza TDD con la salida real de las mismas 16 pruebas en rojo y verde. Se conservan las 159 pruebas originales del backend, las 59 del frontend y los escenarios existentes de Playwright. Las ejecuciones completas y el análisis de configuración/credenciales están registrados en [tdd/despliegue/registro.md](tdd/despliegue/registro.md).

Las pruebas locales verifican la entrada Express con solicitudes HTTP y MongoDB temporal, el arranque local y la interfaz. No sustituyen el empaquetado efectivo en Vercel ni una conexión al clúster Atlas real. Estos dos puntos se confirman después de completar los pasos manuales y las pruebas de humo.

Resultados: backend **175/175**, frontend **59/59**, compilación de producción exitosa y Playwright **10/10 en ejecución aislada**. La primera ejecución de Playwright obtuvo 9/10 por un error de lectura de una respuesta al recargar; ambas ejecuciones se conservan sin modificar los tests. La intermitencia de sincronización queda documentada en el registro y no se considera corregida por la sola reejecución.

## 11. Diagnóstico interno seguro de HTTP 500

La corrección `fix/diagnostico-produccion` incorpora una línea JSON con `event: backend_error` para cada error inesperado atendido por el manejador. El cliente conserva exactamente el HTTP 500 y el mensaje genérico existentes. Los errores esperados 400/404, los preflight y las solicitudes exitosas no generan estos registros.

La línea contiene únicamente `event`, `stage`, `reason`, `type` y, cuando pertenece a una lista permitida, `code`. No incluye URI, usuario, contraseña, entorno, mensaje/stack originales, objetos cause, cuerpos, cabeceras ni parámetros de solicitudes. La etapa se asocia internamente al error, sin agregar campos a la respuesta. Una falla del logger no modifica la respuesta HTTP.

Después de revisar e integrar manualmente la corrección hacia develop y publicar la versión revisada en main:

1. Confirmar que el deployment de Production del backend contiene la corrección y volver a desplegar si corresponde. No alcanza con redeployar un commit anterior.
2. Abrir el proyecto backend en Vercel → **Logs**, seleccionar **Production** y el deployment actual, y activar la vista reciente/Live.
3. Hacer una solicitud GET a `/api/orders`, abrir el registro de esa invocación y buscar `backend_error`. Vercel agrupa automáticamente los registros por solicitud; no se agrega un identificador ni una cabecera nueva a la API.
4. Interpretar la categoría mediante la tabla siguiente, corregir la configuración que corresponda y desplegar de nuevo. No compartir valores de secretos.

| Etapa / reason | Qué revisar |
|---|---|
| `configuration` / `MISSING_MONGODB_URI` | Nombre de la variable, proyecto backend, entorno Production y commit desplegado |
| `configuration` / `INVALID_CORS_ORIGIN` | Origen exacto del frontend: sin ruta, barra final, consulta ni credenciales |
| `configuration` / `INVALID_PORT` | Valor inválido de PORT; Vercel no requiere configurarlo manualmente |
| `database.connect` / `INVALID_CONNECTION_STRING` | Formato del secreto, comillas accidentales, marcadores sin completar y codificación de caracteres reservados |
| `AUTHENTICATION_FAILED` | Usuario de base Atlas, contraseña codificada una sola vez y authSource; incluye código 18 y el rechazo de autenticación reconocido con código 8000 |
| `ACCESS_DENIED` / código `13` | Base seleccionada en la URI y privilegios del usuario sobre esa base |
| `DNS_ERROR` | Resolución del nombre de Atlas desde la función |
| `TLS_ERROR` | Configuración TLS/certificados, sin desactivar su validación |
| `SERVER_SELECTION_ERROR` o `CONNECTION_ERROR` | Red, clúster y disponibilidad; el código permitido puede aportar más contexto |
| `DATABASE_ERROR` | Fallo MongoDB que requiere revisar el código permitido y los permisos/configuración |
| `request` | El fallo ocurrió fuera de las dos etapas de inicialización etiquetadas; por ejemplo, al consultar datos después de conectar |
| `UNEXPECTED_ERROR` | Error sin una clasificación conocida; se conserva un tipo permitido o `UnknownError`, sin imprimir detalles libres |

Los códigos y tipos desconocidos se omiten o normalizan. Algunas causas anidadas conocidas se clasifican con profundidad acotada, sin serializarlas. Esta instrumentación permite distinguir las causas; no implica que se haya identificado o corregido el error concreto de la cuenta de producción antes de leer su nuevo registro.

Ejemplo ilustrativo, no resultado observado en producción:

```json
{"event":"backend_error","stage":"configuration","reason":"INVALID_CORS_ORIGIN","type":"Error"}
```

Las pruebas y evidencias del cambio están en [tdd/diagnostico-produccion/registro.md](tdd/diagnostico-produccion/registro.md). Los registros simulados que aparecen en la suite backend pertenecen a errores internos provocados por sus pruebas, no a Atlas ni a clientes reales.
