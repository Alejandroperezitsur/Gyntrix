import { db } from '@/db';
import { demoMode } from './demoMode';

export async function prepareGym() {
  if (!demoMode) return;
  await db.transaction('rw', db.gymConfig, db.clients, db.workouts, db.routines, async () => {
    if (await db.hasConfig()) return;
    const now = new Date();
    const timestamps = { createdAt: now, updatedAt: now };
    await db.saveConfig({ name: 'Estudio Norte', logo: null, primaryColor: '#155e75', secondaryColor: '#e0f2fe', ...timestamps });
    for (const [index, name] of ['Alma Vega', 'Leo Luna', 'Mar Solís'].entries()) {
      const clientId = 'client-' + index;
      const routineId = 'routine-' + index;
      const exercise = { id: 'row', name: 'Remo con mancuerna', sets: 3, targetReps: 10 };
      await db.clients.add({ id: clientId, name, age: 26 + index, initialWeight: 70 + index, currentWeight: 70 + index, ...timestamps });
      const exercises = [
        exercise,
        { id: 'squat', name: 'Sentadilla con mancuerna', sets: 3, targetReps: 10 },
        { id: 'press', name: 'Press de hombro', sets: 3, targetReps: 8 },
      ];
      await db.routines.add({ id: routineId, clientId, name: 'Fuerza básica', day: 'Lunes', exercises, ...timestamps });
      if (index === 2) continue;
      for (const daysAgo of [7, 3]) {
        const date = new Date(now);
        date.setDate(date.getDate() - daysAgo);
        await db.workouts.add({ id: clientId + '-' + daysAgo, clientId, routineId, date, createdAt: date,
          exercises: [{ exerciseId: exercise.id, exerciseName: exercise.name, weight: daysAgo === 7 ? 8 : 10, reps: 10, sets: 3 }] });
      }
    }
  });
}
