import { z } from 'zod';

const id = z.string().trim().min(1);
const date = z.iso.datetime().transform(value => new Date(value));
const timestamps = { createdAt: date, updatedAt: date };
const quantity = z.number().nonnegative();
const count = quantity.int();
const exercise = z.object({ id, name: z.string(), sets: count, targetReps: count });
const log = z.object({
  exerciseId: id, exerciseName: z.string(), weight: quantity, reps: count, sets: count,
});

const backupSchema = z.object({
  version: z.enum(['1.0.0', '2.0.0']),
  exportedAt: z.iso.datetime(),
  gymConfig: z.object({
    id: z.literal('main'), name: z.string().trim().min(1),
    logo: z.string().regex(/^data:image\/(png|jpeg|webp|gif);base64,/i).nullable(),
    primaryColor: z.string().regex(/^#[\da-f]{6}$/i),
    secondaryColor: z.string().regex(/^#[\da-f]{6}$/i), ...timestamps,
  }).nullable(),
  clients: z.array(z.object({
    id, name: z.string(), age: count, initialWeight: quantity, currentWeight: quantity, ...timestamps,
  })),
  routines: z.array(z.object({ id, clientId: id, day: z.string(), name: z.string(), exercises: z.array(exercise), ...timestamps })),
  workouts: z.array(z.object({
    id, clientId: id, routineId: id, date, notes: z.string().optional(), exercises: z.array(log), createdAt: date,
  })),
  drafts: z.array(z.object({
    id, clientId: id, routineId: id, startedAt: date, logs: z.record(id, log),
    lastExerciseId: id.optional(), completedExerciseIds: z.array(id).optional(),
  })).optional(),
});

type DecodedBackup = z.output<typeof backupSchema>;
export type GymBackup = DecodedBackup & { drafts: NonNullable<DecodedBackup['drafts']> };

export function decodeBackup(input: unknown): GymBackup {
  const result = backupSchema.safeParse(input);
  if (!result.success) {
    const field = result.error.issues[0].path.join('.');
    throw new Error(field ? 'El respaldo contiene datos inválidos en ' + field + '.' : 'El archivo no es un respaldo válido.');
  }
  const data = result.data;
  if (data.version === '2.0.0' && !data.drafts) throw new Error('El respaldo no incluye la sección de entrenamientos en curso.');

  const drafts = data.drafts ?? [];
  const clientIds = new Set(data.clients.map(client => client.id));
  const routines = new Map(data.routines.map(routine => [routine.id, routine]));
  if (clientIds.size !== data.clients.length || routines.size !== data.routines.length ||
      new Set(data.workouts.map(workout => workout.id)).size !== data.workouts.length ||
      new Set(drafts.map(draft => draft.clientId)).size !== drafts.length ||
      new Set(drafts.map(draft => draft.id)).size !== drafts.length) {
    throw new Error('El archivo contiene registros duplicados.');
  }
  // Completed sessions keep their logs when a routine is deleted.
  if (data.routines.some(routine => !clientIds.has(routine.clientId) ||
      new Set(routine.exercises.map(item => item.id)).size !== routine.exercises.length) ||
      data.workouts.some(workout => !clientIds.has(workout.clientId) ||
        (routines.has(workout.routineId) && routines.get(workout.routineId)?.clientId !== workout.clientId)) ||
      drafts.some(draft => routines.get(draft.routineId)?.clientId !== draft.clientId ||
        Object.entries(draft.logs).some(([key, item]) => key !== item.exerciseId))) {
    throw new Error('El archivo contiene clientes, rutinas o entrenamientos que no coinciden.');
  }
  return { ...data, drafts };
}
