# Pull Requests del proyecto

Ramas encadenadas: cada PR muestra solamente la historia correspondiente al compararlo con su base. Las ramas se conservan para revisión y se integrarán en orden HU-01 a HU-05. Cuando una historia se incorpore en develop, actualizar la base del siguiente PR según corresponda. No usar squash o rebase de una rama anterior sin actualizar después las dependientes.

| Historia | Rama | Base inicial | Descripción | Preparar PR en GitHub |
|---|---|---|---|---|
| HU-01 | `feature/HU-01-crear-pedido` | `develop` | [Creación y configuración](HU-01.md) | [Comparar](https://github.com/MarielGodoy/food-truck-pedidos/compare/develop...feature%2FHU-01-crear-pedido?expand=1) |
| HU-02 | `feature/HU-02-listar-pedidos` | `feature/HU-01-crear-pedido` | [Listado completo](HU-02.md) | [Comparar](https://github.com/MarielGodoy/food-truck-pedidos/compare/feature%2FHU-01-crear-pedido...feature%2FHU-02-listar-pedidos?expand=1) |
| HU-03 | `feature/HU-03-listar-pendientes` | `feature/HU-02-listar-pedidos` | [Pendientes](HU-03.md) | [Comparar](https://github.com/MarielGodoy/food-truck-pedidos/compare/feature%2FHU-02-listar-pedidos...feature%2FHU-03-listar-pendientes?expand=1) |
| HU-04 | `feature/HU-04-avanzar-estado` | `feature/HU-03-listar-pendientes` | [Estados atómicos](HU-04.md) | [Comparar](https://github.com/MarielGodoy/food-truck-pedidos/compare/feature%2FHU-03-listar-pendientes...feature%2FHU-04-avanzar-estado?expand=1) |
| HU-05 | `feature/HU-05-validaciones-y-errores` | `feature/HU-04-avanzar-estado` | [Errores y documentación](HU-05.md) | [Comparar](https://github.com/MarielGodoy/food-truck-pedidos/compare/feature%2FHU-04-avanzar-estado...feature%2FHU-05-validaciones-y-errores?expand=1) |

Los enlaces preparan la comparación y el formulario de creación; no representan PRs ya abiertos. Los títulos y cuerpos propuestos están en los archivos de descripción. La versión completa está en HU-05.

## Resultados

Suite final: 159/159 pruebas en 8 archivos. Evidencia completa en [../tdd/final/01-suite-completa.txt](../tdd/final/01-suite-completa.txt). Registro de TDD y correcciones en [../tdd/registro.md](../tdd/registro.md). Contratos e instrucciones en [../api.md](../api.md).

## Frontend

| Cambio | Rama | Base | Descripción | Preparar PR en GitHub |
|---|---|---|---|---|
| Interfaz de las cinco historias y Playwright | `feature/frontend-gestion-pedidos` | `develop` | [Frontend y end-to-end](frontend.md) | [Crear PR hacia develop](https://github.com/MarielGodoy/food-truck-pedidos/compare/develop...feature%2Ffrontend-gestion-pedidos?expand=1) |

El enlace abre el formulario de creación del PR; no representa un PR ya abierto. Resultados e instrucciones en [../frontend.md](../frontend.md).

## Preparación del despliegue

| Cambio | Rama | Base | Descripción | Preparar PR en GitHub |
|---|---|---|---|---|
| Entrada Vercel, conexión Atlas y documentación | `feature/despliegue` | `develop` | [Preparar despliegue](despliegue.md) | [Crear PR hacia develop](https://github.com/MarielGodoy/food-truck-pedidos/compare/develop...feature%2Fdespliegue?expand=1) |

La rama de producción definitiva es **main**. La integración del PR y la promoción posterior develop → main son manuales y no forman parte de la publicación de esta rama. El [procedimiento de despliegue](../despliegue.md) explica el orden y las comprobaciones posteriores.
