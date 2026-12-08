# Reflexión

En este proyecto decidí trabajar con la opción C y limitarme a las cinco historias de usuario.
Definí el modelo de pedido, las reglas de estados y las validaciones que debía respetar la aplicación.
También decidí que no necesitaba un catálogo de productos ni autenticación para el alcance de la consigna.
Usé ChatGPT para preparar los prompts y revisar las propuestas de Codex.
Codex propuso la arquitectura por capas, la implementación y las pruebas automatizadas.
Antes de aprobar el plan, revisé la representación del total, el flujo de ramas y la configuración de CORS.
Pedí que el total se mantuviera como número y que se controlara la precisión decimal.
La revisión automatizada detectó que una URL mal codificada devolvía 500 en lugar de 400.
Pude revisar el fallo mediante la evidencia de TDD y la corrección del manejador de errores.
El despliegue también mostró un problema que no se había manifestado en las pruebas locales.
La API respondía 500 sin información suficiente en los registros de Vercel.
Con el diagnóstico seguro propuesto por Codex pude distinguir un fallo de autenticación de MongoDB.
Actualicé las credenciales y después corregí CORS con el dominio real del frontend.
El prompt que mejor funcionó fue el del backend, elaborado a partir de preguntas sobre los requisitos.
Me permitió aclarar decisiones antes de programar y separar las pruebas de backend de las de interfaz.
También ayudó que el criterio de terminado fuera verificable mediante historias y pruebas.
Si empezara nuevamente, prepararía antes las variables y los dominios previstos para el despliegue.
Incorporaría desde el comienzo registros seguros para detectar errores de configuración.
Organizaría las capturas de evidencia a medida que completo cada historia de usuario.
Aprendí que dirigir a la IA implica revisar sus decisiones, comprobar resultados y no limitarme a aceptar código.
