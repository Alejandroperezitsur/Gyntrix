# ADR 0001 — Offline-first, motor de progreso puro y respaldos validados

- **Estado:** aceptado
- **Contexto:** Gyntrix debe funcionar como gimnasio white-label sin servidor ni cuenta: la marca, los clientes, las rutinas y los entrenamientos viven en el navegador. Los respaldos JSON viajan por WhatsApp/disco y no pueden confiarse a ciegas, y la detección de progreso/estancamiento debe ser auditable y probarse sin tocar la UI.
- **Decisión:**
  - IndexedDB con Dexie (`src/db/index.ts`): esquema versionado (v1: `gymConfig`, `clients`, `routines`, `workouts`; v2 añade `drafts` para sesiones en curso). La migración agrega `drafts` sin tocar los datos existentes.
  - El motor de progreso vive en `src/domain/progress.ts` como módulo puro (volumen, variación porcentual, tendencia y detección de estancamiento tras 3 sesiones sin avance) y está cubierto por `src/domain/progress.test.ts` con Vitest (6 pruebas).
  - El respaldo JSON (`src/db/backup.ts`) se valida con un esquema Zod antes de tocar la base: versiones admitidas (`1.0.0`, `2.0.0`), fechas ISO, referencias íntegras (clientes, rutinas, entrenamientos, borradores) y sin registros duplicados. Una restauración inválida se rechaza con el campo problemático nombrado y la base queda intacta.
  - La restauración completa (`importAllData`) es transaccional: limpia y repuebla las tablas en una única transacción de Dexie.
  - El modo demo usa la base `GyntrixDemo`, separada de `GyntrixDB`.
- **Consecuencias:**
  - Sin cuentas ni sincronización: cada navegador tiene su propio gimnasio; el respaldo JSON es el único transporte de datos.
  - El esquema de respaldo es contrato: cambiarlo implica admitir versiones nuevas o migrar en `decodeBackup`.
  - El estancamiento se calcula por ejercicio sobre el historial almacenado; no interpreta técnica, lesiones ni objetivos personalizados.
  - Si el navegador limpia el almacenamiento sin respaldo, los datos se pierden: la app ofrece exportar antes de reiniciar y la UI lo recuerda.
