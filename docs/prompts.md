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