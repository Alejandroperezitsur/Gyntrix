import { describe, expect, it } from 'vitest';
import { analyzeExerciseProgress, volume, volumeChangePercent } from './progress';

const session = (day: number, weight: number, reps: number) => ({
  date: new Date(2026, 0, day),
  weight,
  reps,
});

describe('motor de progreso', () => {
  it('calcula volumen y variación porcentual', () => {
    expect(volume(20, 10)).toBe(200);
    expect(volumeChangePercent(session(1, 20, 10), session(2, 25, 10))).toBe(25);
    expect(volumeChangePercent(session(1, 0, 10), session(2, 25, 10))).toBeNull();
  });

  it('requiere al menos dos sesiones para declarar progreso', () => {
    expect(analyzeExerciseProgress([])).toEqual({ status: 'stable', trend: 'flat' });
    expect(analyzeExerciseProgress([session(1, 30, 10)])).toEqual({ status: 'stable', trend: 'flat' });
  });

  it('detecta progreso cuando la última sesión supera a la anterior', () => {
    const result = analyzeExerciseProgress([session(3, 25, 10), session(2, 20, 10), session(1, 20, 10)]);
    expect(result).toEqual({ status: 'progress', trend: 'up' });
  });

  it('ordena por fecha aunque el historial llegue desordenado', () => {
    const result = analyzeExerciseProgress([session(1, 20, 10), session(3, 30, 10), session(2, 25, 10)]);
    expect(result.status).toBe('progress');
  });

  it('marca estancamiento tras tres sesiones sin superar la base', () => {
    const result = analyzeExerciseProgress([session(4, 20, 9), session(3, 20, 9), session(2, 20, 10), session(1, 20, 10)]);
    expect(result).toEqual({ status: 'stalled', trend: 'flat' });
    expect(analyzeExerciseProgress([session(3, 20, 8), session(2, 20, 10), session(1, 20, 10)]).status).toBe('stalled');
  });

  it('distingue estable y descenso cuando no hay estancamiento de tres sesiones', () => {
    expect(analyzeExerciseProgress([session(2, 20, 10), session(1, 20, 10)])).toEqual({ status: 'stable', trend: 'flat' });
    expect(analyzeExerciseProgress([session(2, 18, 10), session(1, 20, 10)])).toEqual({ status: 'stable', trend: 'down' });
  });
});
