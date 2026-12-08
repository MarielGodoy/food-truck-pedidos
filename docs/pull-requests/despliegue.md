# Preparar Express, Vite y MongoDB para el despliegue en Vercel

Base: `develop`. Rama: `feature/despliegue`. Rama de producción definitiva en Vercel: **`main`**.

La API se iniciaba únicamente como servidor local y la versión de Node podía avanzar a una versión mayor en Vercel. Este cambio incorpora una entrada Express exportada sin abrir puertos, espera la conexión antes de operar pedidos, comparte el intento concurrente y reutiliza la conexión disponible. Los errores de conexión conservan las respuestas seguras y CORS; una solicitud posterior puede recuperarse.

Se conserva `src/server.js` para ejecución local y se fijan Node 24.x y la configuración de cada proyecto Vercel. No cambian las rutas, las reglas de pedidos, las dependencias ni sus versiones. Las pruebas existentes permanecen iguales.

## TDD y verificación

Se escribieron 16 pruebas nuevas para conexión y entrada Vercel. El rojo real tuvo 11 fallos y 5 éxitos; el verde aprobó las mismas 16 sin modificar aserciones. Se verifican los cuatro endpoints con HTTP y MongoDB temporal, espera de conexión, preflight, errores seguros, reutilización y recuperación.

Las ejecuciones completas del backend, frontend, Playwright y compilación, junto con la revisión de credenciales, están en [el registro de despliegue](../tdd/despliegue/registro.md).

Resultados: backend 175/175, frontend 59/59, compilación exitosa y Playwright 10/10 en ejecución aislada. La primera ejecución de Playwright fue 9/10 por un error de lectura de respuesta al navegar; el registro fallido permanece y la intermitencia no se presenta como corregida. Los tests existentes no se alteraron.

## Publicación manual posterior

README y [docs/despliegue.md](../despliegue.md) detallan los pasos de Atlas Free, dos proyectos Vercel Hobby, variables y pruebas de humo. MONGODB_URI se configura como secreto solo en el backend; el frontend utiliza VITE_API_URL y el backend autoriza su origen mediante CORS_ORIGIN.

Esta rama se publica sin fusionar. Después de revisar el PR hacia develop, la promoción revisada develop → main se realiza manualmente. Los dos proyectos Vercel deben seguir main como Production Branch. No se crearon recursos Atlas/Vercel ni se ejecutaron pruebas sobre URLs públicas: esas verificaciones requieren completar los pasos manuales.
