# Architecture Decision Records (ADR)

## 1. Project structure & layers

Para el proyecto se elige una arquitectura feature-based, que nos brinda las siguientes características:

- **Escalable**: cada módulo (restaurants, favorites, filters) puede crecer o modificarse sin afectar otras partes del proyecto.
- **Mantenible**: el código está organizado por features, lo que facilita entender y actualizar la lógica.
- **Reutilización**: componentes y funciones dentro de cada feature se pueden reutilizar en otras pantallas o features.
- **Colaboración**: permite que varios desarrolladores trabajen en diferentes features al mismo tiempo sin conflictos.
- **Testings**: la separación por features facilita realizar pruebas unitarias e integraciones de forma independiente.

---

## 2. State management

### TanStack Query (server state)

TanStack Query se utiliza para manejar todo el estado que proviene de una fuente externa y requiere cacheo, sincronización y manejo de errores, incluyendo:

- feed de restaurantes
- paginación infinita
- detalle de restaurante
- estado de favoritos (mutations)

Esta decisión permite centralizar la lógica de networking, retries, invalidación y cache persistence.

### Local UI State

El estado puramente visual o de interacción se mantiene fuera del cache, por ejemplo:

- input de búsqueda
- filtros activos
- estados visuales de componentes (active, focus, loading local)
- validaciones de formularios

Esto evita sobrecargar el cache con estado que no necesita persistencia ni sincronización.

---

## 3. Networking + caching

### Pagination strategy

Se implementa paginación infinita basada en página utilizando `useInfiniteQuery`, solicitando un número fijo de ítems por request.  
Esto reduce el payload inicial, mejora el performance del feed y escala mejor para listas grandes.

### Invalidation approach

- El feed se invalida cuando una acción impacta directamente la lista (por ejemplo, al marcar o desmarcar favoritos).
- El pull-to-refresh fuerza una recarga manual de los datos.
- Se evita invalidar queries innecesarias para reducir requests redundantes.

### staleTime choices

- **Feed**: 5 minutos, priorizando estabilidad visual y performance.
- **Detalle**: 10 minutos, dado que la información del restaurante cambia con menor frecuencia.

### Retries and backoff

Se configuran reintentos automáticos con **exponential backoff** para manejar errores de red transitorios.

- Se limita el número de retries.
- No se reintentan errores 4xx.
- Se evita un consumo innecesario de batería y red en escenarios offline.

### Error handling conventions

Los errores se manejan de forma consistente mediante estados de UI reutilizables:

- mensajes claros para el usuario
- acciones de retry visibles
- feedback explícito ante pérdida de conexión o fallos de carga

---

## 4. Offline resilience (baseline)

### Cache persistence approach

Se persiste el cache de TanStack Query usando **AsyncStorage**, permitiendo reutilizar datos previamente cargados como el feed, el detalle y el estado de favoritos.

### Offline UX expectations and edge cases

- Detección de pérdida de conexión.
- Banner informativo indicando que se muestran datos guardados.
- Navegación funcional utilizando datos cacheados.

### Connectivity drops mid-session

Si la conexión se pierde durante la sesión:

- la aplicación continúa funcionando con el cache disponible
- el usuario puede seguir navegando entre pantallas
- al recuperar la conexión, el usuario puede refrescar manualmente los datos para sincronizarlos.

---

## 5. Observability

Para un entorno productivo se considera:

- logging estructurado
- analytics de navegación y acciones clave
- crash reporting

Como referencia, se propone la integración de **Firebase (Analytics y Crashlytics)**, manteniendo una capa de abstracción que permita cambiar de proveedor en el futuro sin afectar el dominio de la aplicación.
