import type { ProgressStatus } from '@/types';

export interface ExerciseSession {
  date: Date | string;
  weight: number;
  reps: number;
}

export interface ProgressAnalysis {
  status: ProgressStatus;
  trend: 'up' | 'down' | 'flat';
}

/** Volumen de una serie: peso × repeticiones. */
export function volume(weight: number, reps: number): number {
  return weight * reps;
}

/**
 * Analiza el historial de un ejercicio (más reciente primero):
 * - progress: la última sesión superó en volumen a la anterior.
 * - stalled: hay al menos 3 sesiones y la última no supera a la de hace 3 sesiones.
 * - stable: sin cambios o variación menor.
 */
export function analyzeExerciseProgress(history: ExerciseSession[]): ProgressAnalysis {
  if (history.length < 2) return { status: 'stable', trend: 'flat' };

  const sorted = [...history].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const latestVolume = volume(sorted[0].weight, sorted[0].reps);
  const previousVolume = volume(sorted[1].weight, sorted[1].reps);

  if (latestVolume > previousVolume) return { status: 'progress', trend: 'up' };

  if (sorted[2]) {
    const threeAgoVolume = volume(sorted[2].weight, sorted[2].reps);
    if (latestVolume <= threeAgoVolume) return { status: 'stalled', trend: 'flat' };
  }

  return { status: 'stable', trend: latestVolume === previousVolume ? 'flat' : 'down' };
}

/** Variación porcentual de volumen entre dos sesiones; null si la base es 0. */
export function volumeChangePercent(previous: ExerciseSession, current: ExerciseSession): number | null {
  const base = volume(previous.weight, previous.reps);
  if (base <= 0) return null;
  return Math.round(((volume(current.weight, current.reps) - base) / base) * 1000) / 10;
}
