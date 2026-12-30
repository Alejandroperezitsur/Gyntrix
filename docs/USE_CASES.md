# Casos de uso de Gyntrix

## UC-1 — Configurar el gimnasio (white-label)

1. Al abrir la app por primera vez se lanza el asistente de configuración (`SetupWizard`).
2. El usuario define nombre, logotipo (JPG/PNG/WebP) y colores primario/secundario.
3. Los colores se aplican a toda la app y la configuración se guarda en `gymConfig` (IndexedDB).

## UC-2 — Gestionar clientes

1. Dar de alta cliente (nombre, edad, peso inicial/actual) desde `CreateClientModal`.
2. Buscar y listar clientes, ver detalle con estadísticas y pestañas (rutinas, historial, progreso).
3. Editar datos o eliminar el cliente: la eliminación es en cascada y borra rutinas, entrenamientos y borradores del cliente en una transacción.

## UC-3 — Diseñar rutinas y entrenar

1. Crear rutina por cliente y día de la semana con ejercicios, series y repeticiones objetivo.
2. Iniciar un entrenamiento: la sesión crea un borrador (`drafts`) con cronómetro y registro de peso/reps/series por ejercicio.
3. Marcar ejercicios como realizados y finalizar: el borrador se transforma en una sesión guardada y desaparece de la tabla de borradores.
4. Mientras hay un borrador activo, la rutina queda bloqueada para edición (evita perder el progreso de la sesión).

## UC-4 — Seguir progreso y estancamiento

1. El motor de `src/domain/progress.ts` analiza el historial de cada ejercicio.
2. Muestra estado: mejora (última sesión supera la anterior), estable o estancado (3 sesiones sin superar la base).
3. La analítica global resume peso corporal, ejercicio más fuerte, ejercicios estancados y tasa de entrenamientos.

## UC-5 — Respaldo y restauración

1. **Exportar:** genera un JSON versionado con gymConfig, clientes, rutinas, entrenamientos y borradores.
2. **Importar (merge):** el archivo se valida con Zod (`decodeBackup`); si es válido, se fusionan los registros en una transacción.
3. **Importar (reemplazo):** requiere confirmación explícita, limpia las tablas y restaura el archivo validado.
4. **Archivo corrupto o incoherente:** se rechaza nombrando el campo inválido; la base no se modifica.

## UC-6 — Funcionar sin conexión

1. Tras la primera carga, el service worker precachea el shell.
2. Sin internet, la app abre, muestra clientes, registra entrenamientos y permite exportar respaldos.
3. Los datos nunca salen del navegador salvo que el usuario exporte el archivo.

## Límites

- Sin cuentas, sin sincronización multi-dispositivo y sin pagos: el respaldo JSON manual es el único transporte.
- El logotipo se almacena como data URL en IndexedDB (pesa hasta ~2 MB por diseño).
- El demo usa datos de muestra; los análisis son sobre el historial almacenado, sin consejo médico ni deportivo.
