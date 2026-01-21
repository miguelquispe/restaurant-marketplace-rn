# Restaurant Marketplace RN – Implementation Guide

Este documento define los pasos de implementación del proyecto, ordenados por prioridad.
Debe usarse como guía incremental para agentes de código (Codex / Copilot), asegurando que cada paso se complete antes de avanzar al siguiente.

---

## PRIORIDAD 1 — Setup & Base del Proyecto

### 1. Inicialización del proyecto

- Crear proyecto con Expo (TypeScript).
- Configurar Expo Router.
- Definir slug y nombre del proyecto como `restaurant-marketplace-rn`.

### 2. Configuración base

- Configurar path aliases (`@/`).
- Definir estructura feature-based inicial:
  - `/features`
  - `/shared`
  - `/app` (Expo Router)
- Agregar linting y formato básico si aplica.

### 3. Navegación base

- Definir layout raíz con Expo Router.
- Configurar navegación principal (stack o tabs).
- Placeholder screens para:
  - Home
  - Restaurant list
  - Restaurant detail

---

## PRIORIDAD 2 — Modelo de Datos & Fake API

### 4. Definición de modelos

- Definir tipos/interfaces de dominio:
  - Restaurant
  - Menu
  - MenuItem
- Evitar dependencias con UI o networking.

### 5. Fake API

- Implementar fuente de datos local (mock/fake).
- Simular:
  - Listado paginado de restaurantes.
  - Detalle de restaurante.
- Simular latencia y errores básicos.

---

## PRIORIDAD 3 — Networking & State Management

### 6. Configuración de TanStack Query

- Instalar y configurar QueryClient.
- Definir provider global.

### 7. Queries por feature

- Crear hooks por feature:
  - useRestaurants
  - useRestaurantDetail
- Implementar:
  - Pagination strategy.
  - staleTime razonable.
  - retries y backoff.
  - manejo de errores estándar.

### 8. Cache & sincronización

- Cachear datos correctamente.
- Permitir refresh manual (pull-to-refresh).
- Manejar reconexión y re-fetch.

---

## PRIORIDAD 4 — UI por Features

### 9. Feature: Restaurant List

- Pantalla de listado de restaurantes.
- Loading, empty y error states.
- Scroll con paginación.

### 10. Feature: Restaurant Detail

- Pantalla de detalle.
- Información general + menú.
- Estados de carga y error.

### 11. Componentes compartidos

- Loader
- Error state
- Empty state
- Separadores y layout base

---

## PRIORIDAD 5 — Offline & UX States

### 12. Manejo offline

- Detectar pérdida de conexión.
- Mostrar estados visuales offline.
- Permitir sincronización manual al recuperar conexión.

### 13. UX refinements

- Skeletons básicos.
- Feedback visual en refresh.
- Mensajes de error claros y consistentes.

---

## PRIORIDAD 6 — Testing

### 14. Testing de lógica

- Tests unitarios para:
  - Funciones puras (filtros, ordenamiento).
  - Helpers de dominio.

### 15. Testing de hooks

- Tests básicos para hooks de TanStack Query.
- Mock de la fake API.

---

## PRIORIDAD 7 — Calidad & Entrega

### 16. Limpieza del proyecto

- Eliminar código no usado.
- Verificar consistencia de nombres.
- Revisar imports y dependencias.

### 17. Documentación mínima

- README con:
  - Setup
  - Decisiones clave
  - Cómo correr el proyecto
- Instrucciones claras para reviewers.

---

## NOTAS IMPORTANTES

- Cada feature debe ser autocontenida.
- Evitar carpetas genéricas que se conviertan en “dumping grounds”.
- Priorizar claridad sobre sobre-ingeniería.
- Implementar solo lo necesario para demostrar criterio técnico.

---
