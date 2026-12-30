# Changelog

Todas las versiones públicas de Gyntrix se documentan aquí.

El formato se basa en Keep a Changelog y el proyecto usa versionado SemVer.

## [Unreleased]

- En preparación: E2E de cliente/rutina/respaldo y auditoría automatizada en CI.

## [1.0.0] - 2026-12-30

### Agregado
- Gimnasio white-label offline: clientes, rutinas, entrenamientos y analítica.
- Motor de progreso puro con 6 pruebas Vitest.
- Respaldo JSON validado con Zod y 4 pruebas Dexie/fake-indexeddb.
- Auditoría Playwright + axe WCAG 2.1 A/AA en escritorio y móvil.

### Cambiado
- Poda de 32 dependencias y 44 componentes `src/components/ui` sin uso.
- Contraste corregido y nombres accesibles en navegación móvil.

### Entrega
- CI con lint, pruebas y build.
- Despliegue en GitHub Pages y release con paquete ZIP y checksums SHA-256.
