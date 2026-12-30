# QA report — Gyntrix (fase de ingeniería)

Fecha: 2026-12-29 · Método: Playwright (Chromium) + axe-core con reglas WCAG 2.1 A/AA sobre el build de producción en `vite preview`, en 1440×900 y 390×844, incluyendo la entrada al gimnasio de muestra («Explorar gimnasio de muestra»).

## Resultado

| Verificación | Desktop 1440 | Mobile 390 |
| --- | --- | --- |
| axe-core (wcag2a/aa, 21a/aa) | 0 violaciones | 0 violaciones |
| Errores de consola / `pageerror` | 0 | 0 |
| Peticiones fallidas | 0 | 0 |
| Imágenes rotas | 0 | 0 |

Flujos observados: landing, configuración del gimnasio de muestra, dashboard con tarjetas de progreso, navegación de escritorio (Clientes/Análisis/Ajustes) y navegación móvil (barra inferior + menú superior).

## Correcciones aplicadas en esta fase

1. **Contraste:** las etiquetas «Hoy» y el texto secundario `text-slate-400` (2.56:1) pasaron a `text-slate-500` (≥4.5:1 sobre blanco) en dashboard, clientes, detalle y ajustes.
2. **Nombre accesible en móvil:** los botones de navegación superior y «Nuevo» escondían su texto con `hidden sm:inline`, dejando botones sin nombre en pantallas chicas. Se cambió a `sr-only sm:not-sr-only`, de modo que el nombre visible existe también para lectores de pantalla; el botón «Volver» recibió `aria-label`.
3. **Poda de dependencias:** se eliminaron 32 dependencias sin uso y 44 componentes `src/components/ui` no referenciados; 84 paquetes menos en `node_modules`.

## Límites

- La auditoría se ejecutó contra el build local de producción; no hay aún un job de CI que ejecute Playwright/axe en cada push (candidato a la siguiente fase).
- Los flujos de rutina/entrenamiento/respaldo se cubren con pruebas unitarias (`src/domain/progress.test.ts`, `src/db/database.test.ts`) y validación Zod de respaldos, no con E2E automatizado todavía.
