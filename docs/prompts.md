# Prompts utilizados durante el desarrollo

Herramientas de IA: ChatGPT y Codex.

## Prompt 01 - Preparación del proyecto

### Objetivo

Preparar la estructura inicial del proyecto de gestión
de pedidos de un food truck (opción C del Módulo Integrador).

### Contexto

El proyecto utilizará MongoDB con Mongoose, Express,
React con Vite y Node.js. Se cuenta con cinco historias
de usuario y sus criterios de aceptación definidos en Trello.

### Restricciones

- No implementar funcionalidades ni instalar dependencias.
- No incorporar secretos ni URLs fijas.
- Presentar un plan y esperar mi aprobación antes de
  crear o modificar archivos.

### Formato de salida

Plan de trabajo para crear las carpetas backend/,
frontend/, e2e/ y docs/, configurar .gitignore,
redactar CLAUDE.md e inicializar un repositorio Git
con las ramas main y develop, conectado a GitHub.

### Criterio de terminado

Estructura inicial creada y versionada, reglas de trabajo
con IA documentadas y repositorio remoto correctamente
configurado.

### Revisión y decisiones

Aprobé el plan propuesto e incorporé dos ajustes:

- Agregar AGENTS.md para adaptar las instrucciones
  del proyecto a Codex.
- Establecer que todos los mensajes de commit
  estén escritos en español.

### Resultado

Se creó la estructura inicial del proyecto,
se configuraron los archivos de instrucciones para
la IA y se publicaron las ramas main y develop en GitHub.

---

## Prompt 02 - Desarrollo del backend

### Generación del prompt

Le solicité a ChatGPT que me ayudara a elaborar un prompt
para desarrollar el backend del proyecto. Antes de redactarlo,
le pedí que realizara las preguntas necesarias para aclarar
los requisitos, las reglas de negocio, las validaciones,
los casos borde y las pruebas automatizadas.

ChatGPT realizó 40 preguntas agrupadas en ocho temas:

- Contexto técnico.
- Modelo de datos.
- Reglas de negocio.
- API REST.
- Validaciones y casos borde.
- Manejo de errores.
- Pruebas automatizadas.
- Entregables y calidad.

### Decisiones tomadas

- Utilizar JavaScript, Express y Mongoose.
- Utilizar Vitest, Supertest y mongodb-memory-server.
- No incorporar autenticación ni catálogo de productos.
- Calcular el total exclusivamente en el servidor.
- Respetar la secuencia de estados indicada en la consigna.
- Considerar pendientes todos los pedidos no entregados.
- Validar las transiciones de estado y los datos ingresados.
- Mantener un formato uniforme de respuestas y errores.
- Aplicar TDD durante el desarrollo.
- No incorporar funcionalidades fuera de las historias de usuario.

### Revisión del prompt generado

Después de revisar la propuesta de ChatGPT, solicité
dos ajustes:

- Especificar el uso de JavaScript con ESM (import/export).
- Limitar los criterios de aceptación de esta etapa al
  backend, dejando los correspondientes a la interfaz
  para el frontend y las pruebas end-to-end.

### Prompt definitivo

1. Objetivo

Desarrollar el backend de una aplicación de gestión de pedidos de un food truck utilizando el stack MERN. El backend debe permitir crear pedidos calculando su total en el servidor, listar todos los pedidos, consultar los pendientes por orden de llegada y actualizar sus estados respetando las reglas de negocio establecidas.

La implementación debe incluir validación de datos, manejo centralizado de errores, pruebas automatizadas de integración y documentación de la API.

2. Contexto

El proyecto corresponde a la opción C del Módulo Integrador del curso Fullstack. El repositorio de GitHub ya cuenta con una estructura inicial de carpetas y las ramas main y develop.

Las tecnologías utilizadas para el backend serán:

JavaScript con ESM (ECMAScript Modules), utilizando import/export.

Node.js.

Express.

MongoDB.

Mongoose.

Para las pruebas automatizadas se utilizarán Vitest, Supertest y mongodb-memory-server.

Antes de comenzar, revisá la estructura existente del repositorio, las instrucciones de los archivos CLAUDE.md y AGENTS.md, y las cinco historias de usuario definidas en Trello junto con sus criterios de aceptación.

La implementación debe respetar estos documentos y limitarse al alcance establecido. Si encontrás contradicciones o requisitos ambiguos, consultame antes de tomar una decisión.

En esta etapa se desarrollará exclusivamente el backend. Los criterios de aceptación relacionados con la interfaz de usuario, los mensajes en pantalla y los estados de carga se verificarán más adelante, durante el desarrollo del frontend y las pruebas end-to-end.

3. Restricciones

Modelo de datos

Cada pedido debe contener:

Identificador único.

Nombre del cliente.

Lista de ítems, cada uno con su nombre, cantidad y precio unitario.

Total del pedido.

Estado.

Fecha de creación.

No se manejará un catálogo de productos. Los ítems y sus precios se recibirán directamente al crear el pedido. Los importes estarán expresados en pesos argentinos.

Reglas de negocio

Todos los pedidos deben crearse en estado recibido.

Los estados deben respetar estrictamente la siguiente secuencia: recibido → en preparación → listo → entregado.

No se permite saltear etapas, retroceder, repetir el estado actual ni avanzar desde el estado entregado.

Se consideran pendientes todos los pedidos cuyo estado sea distinto de entregado.

Tanto el listado general como el de pendientes deben ordenarse por fecha de creación, del más antiguo al más reciente.

El total debe calcularse exclusivamente en el backend, multiplicando la cantidad por el precio unitario de cada ítem y sumando los resultados.

Si el cliente envía un total, debe ignorarse.

El cálculo debe evitar inconsistencias derivadas de la precisión decimal de JavaScript.

No se contemplan descuentos, impuestos ni recargos.

Las actualizaciones de estado deben realizarse de manera atómica para evitar inconsistencias ante solicitudes simultáneas sobre un mismo pedido.

Endpoints

Método

Ruta

Funcionalidad

POST

/api/orders

Crear un pedido.

GET

/api/orders

Listar todos los pedidos.

GET

/api/orders/pending

Listar los pedidos pendientes.

PATCH

/api/orders/:id/status

Actualizar el estado de un pedido.

El endpoint de actualización debe recibir el estado deseado y verificar que corresponda al siguiente estado permitido.

Validaciones

El nombre del cliente y los nombres de los ítems deben ser cadenas de texto no vacías ni compuestas únicamente por espacios.

Cada pedido debe contener al menos un ítem.

Las cantidades deben ser números enteros mayores a cero.

Los precios unitarios deben ser números finitos mayores o iguales a cero.

No se deben aceptar tipos de datos incorrectos ni realizar conversiones implícitas para admitir datos inválidos.

Se permite repetir ítems dentro de un mismo pedido.

Se debe validar el formato de los identificadores antes de consultar la base de datos.

Se debe validar que el estado solicitado exista y que la transición esté permitida.

Solo deben procesarse los campos esperados.

El identificador, el estado inicial, el total y la fecha de creación deben ser determinados por el backend.

No deben establecerse límites adicionales que no estén contemplados en las historias de usuario.

Manejo de errores

Implementar un middleware centralizado para gestionar los errores y mantener un formato uniforme en las respuestas.

Las respuestas exitosas deben utilizar la estructura { data } y las respuestas de error, { error: { code, message } }.

Utilizar los siguientes códigos HTTP:

Código

Situación

200

Consulta o actualización exitosa.

201

Pedido creado correctamente.

400

Datos inválidos, identificador con formato incorrecto o transición de estado no permitida.

404

Pedido inexistente.

500

Error interno del servidor.

Si no existen pedidos para listar, devolver un arreglo vacío dentro de data con código HTTP 200.

Los mensajes de error deben estar escritos en español. Los errores internos no deben exponer credenciales, trazas de ejecución ni detalles sensibles de implementación.

Arquitectura

Mantener una separación clara de responsabilidades mediante la siguiente estructura:

routes: definición de endpoints.

controllers: gestión de solicitudes y respuestas HTTP.

services: lógica de negocio.

models: esquemas y modelos de Mongoose.

middlewares: validaciones y manejo de errores.

config: configuración y conexión a la base de datos.

Respetar la estructura existente del repositorio y evitar modificaciones que no sean necesarias.

Pruebas automatizadas

Trabajar bajo la metodología TDD (Test-Driven Development), siguiendo el ciclo Red-Green-Refactor: escribir primero las pruebas, verificar que fallen, implementar la funcionalidad necesaria para que pasen y refactorizar cuando corresponda.

Utilizar Vitest, Supertest y mongodb-memory-server para realizar pruebas de integración aisladas de la base de datos real.

Las pruebas deben contemplar, como mínimo:

Creación exitosa de pedidos.

Asignación automática del estado inicial.

Cálculo correcto del total, incluyendo precios decimales, cantidades múltiples y precios iguales a cero.

Ignorar el total enviado por el cliente.

Admisión de ítems repetidos.

Rechazo de campos obligatorios faltantes y datos inválidos.

Rechazo de pedidos sin ítems.

Rechazo de nombres vacíos o compuestos únicamente por espacios.

Rechazo de cantidades negativas, iguales a cero o decimales.

Rechazo de precios negativos y tipos de datos incorrectos.

Listado general ordenado del pedido más antiguo al más reciente.

Listado de pendientes, incluyendo todos los estados anteriores a entregado.

Exclusión de los pedidos entregados del listado de pendientes.

Listados vacíos.

Todas las transiciones de estado permitidas.

Rechazo de saltos, retrocesos y repeticiones de estado.

Rechazo de actualizaciones desde el estado final.

Identificadores con formato incorrecto.

Pedidos inexistentes.

Actualizaciones simultáneas sobre un mismo pedido.

Formato de las respuestas exitosas y de error.

Manejo seguro de errores internos.

Las pruebas también deben cubrir todos los criterios de aceptación correspondientes al backend definidos en las cinco historias de usuario de Trello. Los criterios relacionados con la interfaz de usuario, los mensajes en pantalla y los estados de carga quedan pendientes para la etapa de desarrollo del frontend y las pruebas end-to-end.

No se exige un porcentaje mínimo de cobertura ni la configuración de un pipeline de CI/CD.

Restricciones generales

Utilizar JavaScript con ESM (import/export), sin utilizar CommonJS (require/module.exports).

No implementar autenticación ni autorización.

No implementar cancelación, edición o eliminación de pedidos.

No incorporar paginación ni filtros adicionales.

No desarrollar funcionalidades del frontend.

No agregar funcionalidades ajenas a las historias de usuario.

No instalar dependencias sin consultarme previamente.

No incluir credenciales reales en el repositorio.

Escribir los mensajes de commit en español.

Respetar las instrucciones de CLAUDE.md y AGENTS.md.

Priorizar soluciones simples, mantenibles y acordes con el alcance académico del proyecto.

4. Formato de salida

El trabajo debe dividirse en dos etapas.

Primera etapa: planificación

Antes de escribir código o modificar archivos, presentá un plan de implementación que incluya:

Análisis de la estructura actual del repositorio y sus instrucciones.

Identificación de las cinco historias de usuario y sus criterios de aceptación, diferenciando los correspondientes al backend de aquellos que se verificarán posteriormente durante el desarrollo del frontend y las pruebas end-to-end.

Propuesta de arquitectura y estructura de archivos.

Diseño del modelo de datos.

Definición de los endpoints y sus contratos.

Estrategia de validación y manejo de errores.

Estrategia para garantizar transiciones de estado atómicas.

Plan de pruebas automatizadas, organizado por funcionalidad.

Dependencias necesarias, indicando cuáles ya están instaladas y cuáles requieren aprobación.

Orden de implementación y propuesta de commits.

Relacioná cada historia de usuario con las funcionalidades y pruebas correspondientes a esta etapa.

Si no tenés acceso a Trello o a los documentos necesarios, solicitame esa información en lugar de asumir su contenido.

Una vez presentado el plan, detenete y esperá mi revisión y aprobación explícita. No escribas código, crees o modifiques archivos, instales dependencias ni realices commits durante esta etapa.

Segunda etapa: implementación

Únicamente después de que apruebe el plan:

Implementá las funcionalidades siguiendo el orden acordado y aplicando TDD.

Escribí código funcional, organizado y mantenible.

Ejecutá las pruebas correspondientes a cada funcionalidad.

Documentá la API en docs/api.md, incluyendo endpoints, cuerpos de solicitud, ejemplos de respuestas, códigos HTTP y reglas de negocio.

Creá el archivo backend/.env.example con las variables de entorno necesarias, sin credenciales reales.

Respetá el flujo de trabajo con ramas establecido en el repositorio.

Al finalizar, presentá un resumen que incluya:

Funcionalidades implementadas.

Archivos creados o modificados.

Pruebas ejecutadas y sus resultados.

Correspondencia entre las historias de usuario, sus criterios de aceptación correspondientes al backend y las pruebas.

Instrucciones para ejecutar el backend y las pruebas.

Problemas encontrados o requisitos que hayan quedado pendientes, si los hubiera.

No declares una prueba como exitosa si no fue ejecutada y verificada.

5. Criterio de terminado

El backend se considerará terminado cuando:

Se hayan cumplido todos los criterios de aceptación correspondientes al backend de las cinco historias de usuario. Los criterios relacionados con la interfaz de usuario, los mensajes en pantalla y los estados de carga no serán requisitos de terminado de esta etapa y se verificarán posteriormente durante el desarrollo del frontend y las pruebas end-to-end.

Los cuatro endpoints funcionen correctamente.

El total de cada pedido se calcule exclusivamente en el servidor.

Todos los pedidos comiencen en estado recibido.

Las transiciones de estado respeten estrictamente la secuencia establecida, incluso ante actualizaciones simultáneas.

Los listados respeten el orden de llegada y el criterio de pedidos pendientes.

Los datos inválidos sean rechazados correctamente.

Las respuestas exitosas y de error respeten los formatos y códigos HTTP establecidos.

Todas las pruebas automatizadas de integración se ejecuten satisfactoriamente.

La documentación de la API esté completa en docs/api.md.

Exista un archivo backend/.env.example sin credenciales reales.

Se respeten la arquitectura, las instrucciones del repositorio y las restricciones establecidas.

No se hayan incorporado funcionalidades ni dependencias no autorizadas.

La aprobación del plan de implementación es una condición obligatoria para comenzar el desarrollo.

---

## Prompt 03 - Frontend y pruebas end-to-end

Herramientas: ChatGPT y Codex. Fecha local de inicio: 7 de diciembre de 2026.

### Solicitud inicial

Desarrollar el frontend de la aplicación de gestión de pedidos de un food truck, correspondiente a la opción C del Módulo Integrador del curso Fullstack. El backend ya estaba integrado en develop, con cuatro endpoints funcionales y 159 pruebas aprobadas.

Antes de comenzar, revisar la estructura del repositorio y AGENTS.md, CLAUDE.md, docs/api.md y docs/prompts.md. Utilizar los contratos existentes de la API y respetar los criterios de aceptación de las cinco historias:

- HU-01: crear pedidos con uno o más ítems.
- HU-02: listar todos los pedidos.
- HU-03: visualizar pendientes por orden de llegada.
- HU-04: avanzar estados respetando la secuencia establecida.
- HU-05: validar entradas y mostrar errores claros.

Restricciones indicadas por la usuaria:

- React, Vite y JavaScript con ESM; componentes funcionales y hooks.
- Separar componentes, páginas, hooks y servicios.
- Centralizar las llamadas al backend en `src/services/api.js`.
- Configurar la URL mediante `VITE_API_URL`.
- Contemplar carga, vacío, error y datos.
- Validar antes de enviar y mostrar los mensajes devueltos por el backend.
- Interfaz moderna, sencilla, responsive, intuitiva y en español.
- CSS plano, sin librerías de interfaz innecesarias.
- Vitest y React Testing Library; llamadas simuladas mediante mocks y consultas por rol y texto, sin clases CSS.
- Aplicar TDD y conservar las evidencias reales en rojo y verde. No modificar tests para conseguir que pasen.
- Consultar antes de modificar el backend o instalar dependencias.
- No agregar funcionalidades fuera de las historias, credenciales ni URLs fijas en el código.
- Crear una rama desde develop y escribir commits en español.

La primera entrega debía incluir únicamente el plan: estructura, componentes, diseño, integración de cuatro endpoints, validaciones, pruebas por historia, dependencias, orden de implementación y Git. La implementación debía esperar la aprobación explícita.

El criterio de terminado exigía cumplimiento de las cinco historias, integración de todos los endpoints, creación/consulta/avance de pedidos, persistencia al recargar mediante la API, estados de interfaz, responsive en español, pruebas de componentes aprobadas, `frontend/.env.example` y commits en español.

### Criterios originales de Trello compartidos por la usuaria

**HU-01 — Crear pedido**

- El nombre del cliente es obligatorio y el pedido debe contener al menos un ítem.
- Cada ítem requiere nombre no vacío, cantidad entera mayor a cero y precio unitario mayor o igual a cero.
- Mostrar los mensajes de error correspondientes.
- El pedido creado debe aparecer en la lista y persistir al recargar la página.

**HU-02 — Listar todos los pedidos**

- Mostrar el cliente, los ítems, el total, el estado y la fecha.
- Mostrar un indicador de carga y un mensaje cuando no existan pedidos.
- Mostrar un mensaje de error legible si falla la API.

**HU-03 — Listar pedidos pendientes**

- Mostrar únicamente los pedidos no entregados, ordenados del más antiguo al más reciente.
- Mostrar un mensaje cuando no existan pedidos pendientes.
- Permitir alternar entre las vistas "Solo pendientes" y "Todos los pedidos".

**HU-04 — Avanzar estado**

- Respetar la secuencia recibido → en preparación → listo → entregado.
- Reflejar inmediatamente el cambio de estado confirmado por la API.
- Mostrar los errores correspondientes y verificar la persistencia al recargar la página.

**HU-05 — Validaciones y errores**

- Validar los campos del formulario antes de enviar solicitudes inválidas.
- Mostrar en un lugar visible el mensaje de error recibido desde la API.

Se agregó expresamente que la persistencia después de recargar el navegador debía verificarse también mediante Playwright. Se actualizó el plan antes de solicitar su aprobación.

### Aprobación e instrucción de implementación

Texto de la autorización recibida:

> Apruebo el plan completo y autorizo la instalación de las dependencias propuestas: react, react-dom, vite, @vitejs/plugin-react, vitest, jsdom, @testing-library/react, @testing-library/dom, @testing-library/user-event, @testing-library/jest-dom, @playwright/test y mongodb-memory-server. También autorizo la descarga de Chromium.
>
> Avanzá con la implementación completa del frontend y las pruebas end-to-end, siguiendo el plan aprobado.
>
> Podés trabajar de forma autónoma sin solicitar autorización para cada paso. Consultame únicamente si necesitás modificar el alcance, instalar otras dependencias o cambiar el backend.
>
> Asegurate de excluir del repositorio los binarios de Chromium y las cachés generadas.
>
> Quiero una interfaz visualmente atractiva, profesional, intuitiva y responsive, adecuada para la gestión de pedidos de un food truck.
>
> Conservá las evidencias reales de TDD, documentá el prompt utilizado en docs/prompts.md y realizá los commits en español.
>
> Al finalizar, ejecutá todas las pruebas del frontend, Playwright, la compilación de producción y las pruebas de regresión del backend.
>
> Publicá la rama de trabajo e indicame el enlace para crear el Pull Request hacia develop. No fusiones cambios en main ni elimines ramas.
>
> Presentame un resumen de los resultados verificados y de cualquier problema pendiente.

### Decisiones de implementación

- Rama `feature/frontend-gestion-pedidos`, creada desde develop después de comprobar que coincidía con origin/develop.
- Interfaz Al paso, con formulario y tarjetas, CSS propio, selector con los nombres exactos solicitados y diseño adaptable a escritorio y móvil.
- Dependencias directas limitadas a la lista autorizada, con versiones exactas y archivos de bloqueo independientes para frontend y e2e.
- Total y datos generados exclusivamente por el backend. Precios cero, ítems repetidos y más de dos decimales admitidos.
- Vitest con mocks del servicio y pruebas del contrato HTTP con fetch simulado; Playwright con Chromium, API real y MongoDB temporal por escenario.
- Puertos y direcciones del entorno end-to-end generados en ejecución; `VITE_API_URL` y CORS suministrados por entorno. No se modificaron código, dependencias ni tests del backend.
- Evidencias en `docs/tdd/frontend/` y `docs/tdd/e2e/`, sin sobrescribir las del backend ni modificar las aserciones entre rojo y verde.
- Binarios, descargas parciales, cachés, builds, reportes, capturas y trazas excluidos de Git.

La ejecución, los resultados y la correspondencia con Trello se documentan en [frontend.md](frontend.md), [TDD frontend](tdd/frontend/registro.md) y [TDD end-to-end](tdd/e2e/registro.md).

---

## Prompt 04 - Preparación del despliegue en Atlas y Vercel

Herramientas: ChatGPT y Codex. Fecha local: 7 de diciembre de 2026.

### Solicitud de planificación

La usuaria pidió revisar el repositorio, AGENTS.md, CLAUDE.md, la configuración de backend/frontend y sus variables. Solicitó un plan sencillo y gratuito para publicar Express y React/Vite en Vercel con MongoDB Atlas, contemplando compatibilidad, conexión, MONGODB_URI, CORS_ORIGIN, VITE_API_URL, seguridad y pruebas de humo. La primera etapa no autorizaba modificar archivos ni instalar dependencias.

Se revisaron el código y las fuentes oficiales de Express en Vercel, versiones de Node, variables de entorno, monorepos, conexiones de Mongoose y Atlas Free. Se propusieron dos proyectos Vercel Hobby, Atlas Free, entrada Express explícita, conexión reutilizable, Node 24.x y configuración mediante el panel web. La propuesta inicial mencionaba develop como producción; la usuaria la corrigió expresamente a main al aprobar.

### Autorización y aclaraciones definitivas

> Apruebo el plan de despliegue y los ajustes propuestos para Vercel y MongoDB Atlas, con las siguientes aclaraciones:
>
> - Trabajá en una nueva rama `feature/despliegue` a partir de `develop`.
> - La rama de producción definitiva será `main`.
> - No incorpores dependencias nuevas ni funcionalidades adicionales.
> - Conservá las funcionalidades y las pruebas existentes.
> - Aplicá TDD a los cambios necesarios para adaptar el backend al entorno de Vercel.
> - Ejecutá todas las pruebas del backend, frontend y end-to-end, además de la compilación de producción.
> - Documentá el procedimiento en `docs/despliegue.md`, registrá el prompt y las decisiones en `docs/prompts.md` y completá el README.
> - Verificá que no se incluyan credenciales ni información sensible en el repositorio.
> - Realizá los commits en español y publicá la rama en GitHub, sin fusionarla todavía.
>
> Al finalizar, indicame los resultados de las pruebas, el enlace para crear el Pull Request y los pasos exactos que debo realizar en MongoDB Atlas y Vercel.
>
> Procedé con la implementación.

### Decisiones aplicadas

- Se creó `feature/despliegue` desde develop, después de comprobar su coincidencia con origin/develop. No se fusionaron ni eliminaron ramas.
- `backend/app.js` exporta Express por defecto desde una ubicación reconocida por Vercel e importa Express directamente. Reutiliza la fábrica de la API. `src/server.js` conserva el arranque y cierre local, y no se ejecuta al importar la entrada Vercel.
- La fábrica admite una barrera opcional de conexión para las rutas de pedidos, después de CORS/parser. Las rutas, validaciones y respuestas existentes permanecen iguales. El preflight y el JSON mal formado no necesitan acceder a MongoDB.
- La conexión activa de Mongoose se reutiliza; el intento concurrente se comparte y se libera después de finalizar. Los fallos, incluso sincrónicos, permiten un nuevo intento. Un pool pequeño usa maxPoolSize 5 y minPoolSize 0, conservando el timeout de selección de 5000 ms.
- Los dos paquetes desplegables fijan Node 24.x, sincronizando únicamente los metadatos correspondientes de sus archivos de bloqueo. No se agregaron dependencias ni se cambiaron sus versiones.
- Se versionó un vercel.json por proyecto. El backend instala con npm ci --omit=dev para no descargar MongoDB temporal de pruebas; el frontend utiliza Vite y dist. No se agregaron rutas ni reescrituras que cambien /api/orders.
- La rama definitiva de Production es main en ambos proyectos. Se documentan los pasos de revisión feature/despliegue → develop y publicación manual develop → main, antes de importar el código productivo en Vercel. Esta entrega no ejecuta esas fusiones.
- Se mantuvieron los secretos fuera de ejemplos y código, y se agregó .vercel/ a los archivos ignorados. MONGODB_URI se carga como Secret solo en el backend; las direcciones públicas se suministran mediante CORS_ORIGIN y VITE_API_URL.
- Se documentó el acceso de red 0.0.0.0/0 necesario para el escenario gratuito con IP dinámicas, sus implicaciones, el usuario Atlas restringido y el uso de datos ficticios. No se agregó autenticación a la aplicación.
- Se escribieron 16 pruebas nuevas antes de implementar la adaptación. El rojo real tuvo 11 fallos y 5 éxitos; el verde aprobó las mismas 16, sin cambiar aserciones. Las pruebas originales se conservaron.
- Se creó README.md y se completó docs/despliegue.md con pasos de Atlas/Vercel, configuración, diagnósticos y humo. Las pruebas externas sobre Atlas y Vercel requieren los recursos y variables configurados por la usuaria; no se presentan como ejecutadas por los tests locales.

Las evidencias del ciclo y las verificaciones finales están en [tdd/despliegue/registro.md](tdd/despliegue/registro.md). El procedimiento manual está en [despliegue.md](despliegue.md).

### Resultado de la verificación

Backend: 175/175 pruebas; frontend: 59/59; compilación exitosa. Playwright registró una primera ejecución 9/10 con un error de lectura del cuerpo de respuesta durante una recarga y luego una ejecución completa aislada 10/10. Se conservaron ambos registros y no se modificaron los tests ni se habilitaron reintentos para obtener el verde. La intermitencia observada se documentó como limitación pendiente de revisión; no se cambió el alcance para corregir la sincronización del test.

La revisión de dependencias, archivos de entorno, árbol Git e historial accesible no detectó credenciales con los patrones verificados. Las variables reales de Atlas/Vercel deben cargarse manualmente en las cuentas correspondientes. No se crearon esos recursos ni se realizaron fusiones hacia main.

---

## Prompt 05 - Diagnóstico seguro de HTTP 500 en producción

La usuaria informó que el backend ya estaba publicado desde main, que GET `/api/orders` devolvía INTERNAL_ERROR y que Vercel no mostraba un mensaje de diagnóstico. Confirmó el secreto MONGODB_URI en Production, el redeploy y la configuración básica de Atlas. Solicitó revisar la conexión y el manejador, proponer registros seguros y conservar el HTTP 500 genérico, sin modificar archivos hasta aprobar.

Se confirmó mediante un GET público el HTTP 500 y se revisó el código: el manejador no emitía registros. También se observó que readConfig valida CORS_ORIGIN y PORT antes de conectar, por lo que esos errores podían confundirse con fallos de MongoDB. Se propusieron tres archivos de producción, registros estructurados con valores permitidos, etiquetas de etapa y pruebas nuevas sin dependencias.

### Autorización

> Apruebo la propuesta.
>
> Implementá el diagnóstico seguro mediante TDD, respetando las siguientes condiciones:
>
> - Conservá las respuestas HTTP y las funcionalidades existentes.
> - No expongas credenciales ni información sensible.
> - No agregues dependencias.
> - Ejecutá todas las pruebas del backend y conservá las evidencias.
> - Trabajá en una rama `fix/diagnostico-produccion` creada desde `develop`, sincronizada con la versión publicada.
> - Realizá los commits en español y publicá la rama.
> - No fusiones las ramas automáticamente.
>
> Priorizá una implementación mínima para identificar rápidamente la causa del error 500 en producción.

### Decisiones

- Se actualizaron origin/develop y origin/main y se comprobó que sus árboles eran idénticos; main contenía un commit de integración adicional. La rama fix/diagnostico-produccion se creó desde origin/develop actualizado, sin fusiones.
- Se limitaron los cambios de producción a backend/app.js, errorHandler.js y el helper nuevo logError.js. No se alteraron conexión, validaciones, rutas, respuestas ni dependencias.
- Las etapas configuration y database.connect se asocian al error mediante un WeakMap; los demás errores usan request. Se relanza el mismo error y no se agrega información al JSON del cliente.
- El logger emite una única línea JSON con campos y valores permitidos. No imprime errores completos, mensajes, stack, URI, entorno ni datos del request. Los mensajes se inspeccionan solo para categorías fijas de configuración/autenticación y nunca se copian al log.
- Se conservaron las pruebas existentes y se agregaron 21 casos de diagnóstico, incluidos datos ficticios sensibles, causas cíclicas, códigos desconocidos y fallo del logger. Se guardaron el rojo y el verde reales, junto con el hash del archivo de pruebas.
- Se documentó cómo buscar backend_error en Vercel después de publicar manualmente el código revisado en main. El cambio instrumenta el diagnóstico; no se afirma haber corregido aún la causa concreta de producción.

### Resultado verificado

Las 196 pruebas del backend aprobaron: 175 existentes y 21 nuevas. Se conservaron las salidas reales de rojo, verde y regresión completa. La revisión estática de los archivos versionables no encontró coincidencias con los patrones comprobados de URI con credenciales, claves privadas y tokens conocidos. Se comprobó además que los secretos locales y las cachés siguen ignorados por Git; no se leyeron sus valores ni se realizaron cambios en Atlas o Vercel.

Evidencias y resultados en [tdd/diagnostico-produccion/registro.md](tdd/diagnostico-produccion/registro.md).

---

## Prompt 06 - Documentación de la entrega final

Herramientas: ChatGPT y Codex. Fecha local: 8 de diciembre de 2026.

### Solicitud inicial

> Necesito completar la documentación final del proyecto.
>
> - Crear una rama `docs/entrega-final` desde `develop` actualizado.
> - Incorporar el archivo `reflexion.md` que descargué en la carpeta Descargas de Windows, dentro de `docs/reflexion.md`.
> - Actualizar el README con los enlaces definitivos:
>   - Frontend: [https://foodtruck-frontend-two.vercel.app](https://foodtruck-frontend-two.vercel.app)
>   - API: [https://foodtruck-backend.vercel.app/api/orders](https://foodtruck-backend.vercel.app/api/orders)
>   - Trello: [https://trello.com/b/wSvPGPLR/food-truck-gestion-de-pedidos](https://trello.com/b/wSvPGPLR/food-truck-gestion-de-pedidos)
> - Verificar que `docs/prompts.md` conserve los prompts utilizados durante el desarrollo.
> - No modificar código, pruebas ni dependencias.
> - Realizar un commit en español y publicar la rama en GitHub.
>
> Presentame el plan antes de realizar los cambios y esperá mi aprobación.

### Aprobación y aclaraciones

> Apruebo el plan.
>
> Además, verificá que docs/prompts.md incluya los prompts y las decisiones correspondientes al despliegue en Vercel y MongoDB Atlas, y a la implementación del diagnóstico seguro del error HTTP 500 en producción.
>
> Si no están registrados, incorporalos respetando el orden cronológico y basándote exclusivamente en las instrucciones y decisiones reales del desarrollo.
>
> Conservá íntegramente la reflexión descargada y los prompts anteriores.
>
> No modifiques código, pruebas ni dependencias. Procedé con el plan aprobado.

### Decisiones aplicadas

- Se revisaron AGENTS.md, CLAUDE.md, README.md, docs/prompts.md y el archivo descargado antes de presentar el plan. Se esperó la aprobación para crear la rama y editar documentación.
- Se actualizaron las referencias remotas y se creó docs/entrega-final directamente desde origin/develop, en el commit 9713a80, que ya incluía el diagnóstico seguro.
- Se copió el archivo descargado a docs/reflexion.md sin reescribir, corregir ni resumir su contenido. Se comprobó su integridad mediante SHA256 y comparación de bytes: coincidió íntegramente con el original.
- Se incorporaron al README los tres enlaces públicos aportados por la usuaria y el enlace a la reflexión. Se actualizó la descripción de publicación desde main y se distinguieron los resultados históricos de las pruebas de despliegue y diagnóstico.
- Se comprobó que los prompts 01 a 05 ya estaban presentes. El prompt 04 contiene la planificación, autorización y decisiones de Vercel/MongoDB Atlas; el 05 contiene las del diagnóstico seguro, TDD y sus resultados. Se conservaron íntegros y se añadió este registro al final, en orden cronológico.
- El alcance se limita a README.md, docs/reflexion.md y docs/prompts.md. La revisión final comprueba contenido, enlaces locales y el diff documental; no requiere instalar dependencias ni ejecutar nuevamente suites de código.
- Se acordó un único commit en español y publicar la rama para revisión hacia develop, sin fusionar ramas ni desplegar cambios automáticamente.
