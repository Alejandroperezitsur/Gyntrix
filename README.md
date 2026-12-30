# Gyntrix — Gestión de gimnasios

> Desarrollo de la aplicación por **[Alejandro Pérez Vázquez](https://github.com/Alejandroperezitsur)**.

Aplicación **white-label y offline-first** para gimnasios: configura tu marca, administra clientes, crea rutinas, registra entrenamientos y analiza el progreso. Todos los datos viven en el navegador (IndexedDB); no requiere servidor ni cuenta.

- **Demo:** <https://alejandroperezitsur.github.io/Gyntrix/> (elige “Explorar gimnasio de muestra”)
- **Código:** <https://github.com/Alejandroperezitsur/Gyntrix>

![Gyntrix: configuración inicial del gimnasio](docs/gyntrix-demo.png)

## Funcionalidades

- **Configuración white-label:** nombre del gimnasio, logo (JPG/PNG/WebP hasta 2 MB), colores primario y secundario aplicados a toda la app.
- **Clientes:** alta, edición, búsqueda, detalle con estadísticas y eliminación en cascada.
- **Rutinas:** por día de la semana con ejercicios, series y repeticiones objetivo.
- **Entrenamientos:** sesión rápida con cronómetro, registro de peso/reps/series y guardado local.
- **Progreso:** detección de mejora, estancamiento (3 sesiones sin avance) y récords por ejercicio.
- **Analytics:** evolución de peso corporal, ejercicio más fuerte, ejercicios estancados, tasa de entrenamientos y resumen global.
- **Respaldo:** exportar/importar JSON y reinicio completo con confirmación.
- **Offline y PWA:** IndexedDB (Dexie), service worker con precache (`sw.js` generado en build) y manifest instalable.
- **Demo segura:** “Explorar gimnasio de muestra” carga datos de ejemplo sin modificar datos reales.

## Stack

React 19, TypeScript, Vite, Zustand, Dexie.js (IndexedDB), Tailwind CSS, shadcn/ui y Lucide. Motor de progreso puro (`src/domain/progress.ts`), persistencia y validaci?n de respaldos con pruebas (10 pruebas Vitest, incluida fake-indexeddb); las dependencias sin uso fueron retiradas en la fase de ingenier?a.

## Uso local

```bash
npm install
npm run dev      # desarrollo
npm run lint     # ESLint
npm run build    # build de producción
npm run preview  # probar el build
```

El deploy se publica en GitHub Pages al hacer push a `main` con `.github/workflows/pages.yml`.

## Estructura

- `src/features/branding`: configuración inicial (setup wizard), ajustes y restauración de respaldo.
- `src/features/clients`: lista, creación, edición y detalle de clientes.
- `src/features/workouts`: rutinas y sesiones de entrenamiento.
- `src/features/analytics`: analítica por cliente y global.
- `src/db`: esquema Dexie y respaldo/restauración.
- `src/store`: estado global con Zustand.
- `src/components`: layout, navegación inferior, header, estados vacíos/error y diálogos.

## Releases

- Releases permanentes y paquetes ZIP con checksums: <https://github.com/Alejandroperezitsur/Gyntrix/releases>
- `main` despliega en GitHub Pages continuamente; un tag anotado `vX.Y.Z` verifica `package.json`, vuelve a desplegar Pages y crea el GitHub Release.
- Proceso completo: [`docs/release-process.md`](docs/release-process.md). Historial: [`CHANGELOG.md`](CHANGELOG.md).

## Capturas

La captura de la configuración inicial está en `docs/gyntrix-demo.png`. Las capturas de demo usadas en el portafolio están en <https://alejandroperezdev.com/#proyectos>.
