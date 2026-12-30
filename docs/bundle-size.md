# Presupuesto de bundle — Gyntrix

Límite del chunk principal (`index`): **400 KB** (minificado, sin compresión).

## Medición actual

| Chunk | Tamaño | Gzip | Contenido |
|-------|--------|------|-----------|
| `index` | 256.4 KB | 75.5 KB | Código de la aplicación (clientes, rutinas, entrenamientos, progreso) |
| `react-vendor` | 288.6 KB | 94.9 KB | React, React DOM |
| `ui-utils` | 25.5 KB | 8.5 KB | clsx, tailwind-merge, class-variance-authority |
| `zustand` | 0.3 KB | 0.3 KB | Gestión de estado |
| `radix-ui` | 0.2 KB | — | Componentes de UI accesibles |

## Cómo se mide

`npm run build` genera los chunks en `dist/assets/`. El tamaño del chunk principal (`index-*.js`) se mide sin compresión y no debe exceder los 400 KB.

## Decisiones de partición

- `react-vendor`: React y React DOM.
- `react-router`: Enrutamiento (si existe en el build).
- `zustand`: Gestión de estado.
- `sonner`: Notificaciones.
- `radix-ui`: Componentes de UI accesibles.
- `date-fns`: Utilidades de fecha.
- `lucide`: Iconos.
- `ui-utils`: Utilidades pequeñas compartidas.
