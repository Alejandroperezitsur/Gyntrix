import 'fake-indexeddb/auto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { GyntrixDB } from './index';
import { decodeBackup } from './backup';

// demoMode lee location.search al importar el módulo de la base de datos.
beforeAll(() => {
  Object.defineProperty(globalThis, 'location', { value: { search: '' }, configurable: true });
});

let db: GyntrixDB;

beforeAll(async () => {
  ({ db } = await import('./index'));
});

afterAll(async () => {
  await db?.delete().catch(() => undefined);
});

const now = new Date('2026-01-05T10:00:00.000Z');
const client = {
  id: 'c1', name: 'Ana', age: 28, initialWeight: 60, currentWeight: 62,
  createdAt: now, updatedAt: now,
};
const routine = {
  id: 'r1', clientId: 'c1', day: 'Lunes', name: 'Full body',
  exercises: [{ id: 'e1', name: 'Press banca', sets: 3, targetReps: 10 }],
  createdAt: now, updatedAt: now,
};
const workout = {
  id: 'w1', clientId: 'c1', routineId: 'r1', date: now,
  exercises: [{ exerciseId: 'e1', exerciseName: 'Press banca', weight: 50, reps: 10, sets: 3 }],
  createdAt: now,
};
const draft = {
  id: 'd1', clientId: 'c1', routineId: 'r1', startedAt: now,
  logs: { e1: { exerciseId: 'e1', exerciseName: 'Press banca', weight: 40, reps: 8, sets: 2 } },
  completedExerciseIds: [] as string[],
};

describe('base de datos Gyntrix (Dexie + fake-indexeddb)', () => {
  it('guarda y recupera la configuración white-label', async () => {
    await db.saveConfig({
      name: 'Gimnasio de prueba', logo: null,
      primaryColor: '#3b82f6', secondaryColor: '#0ea5e9',
      createdAt: now, updatedAt: now,
    });
    expect(await db.hasConfig()).toBe(true);
    expect((await db.getConfig())?.name).toBe('Gimnasio de prueba');
  });

  it('elimina clientes en cascada con rutinas, entrenamientos y borradores', async () => {
    await db.createClient(client);
    await db.createRoutine(routine);
    await db.createWorkout(workout);
    await db.drafts.put(draft);

    await db.deleteClient('c1');

    expect(await db.clients.count()).toBe(0);
    expect(await db.routines.count()).toBe(0);
    expect(await db.workouts.count()).toBe(0);
    expect(await db.drafts.count()).toBe(0);
  });

  it('exporta, limpia y restaura un respaldo completo', async () => {
    await db.createClient(client);
    await db.createRoutine(routine);
    await db.createWorkout(workout);
    await db.drafts.put(draft);

    const exported = await db.exportAllData();
    const decoded = decodeBackup(JSON.parse(JSON.stringify(exported)));

    await db.resetAllData();
    expect(await db.clients.count()).toBe(0);

    await db.importAllData(decoded);
    expect(await db.clients.count()).toBe(1);
    expect(await db.routines.count()).toBe(1);
    expect(await db.workouts.count()).toBe(1);
    expect(await db.drafts.count()).toBe(1);
    expect((await db.getClientById('c1'))?.name).toBe('Ana');
  });

  it('rechaza un respaldo con referencias rotas sin tocar la base', async () => {
    await db.clients.put(client);
    const broken = JSON.parse(JSON.stringify({
      version: '1.0.0',
      exportedAt: now.toISOString(),
      gymConfig: null,
      clients: [client],
      routines: [],
      workouts: [{ ...workout, clientId: 'c9' }],
      drafts: [],
    }));
    expect(() => decodeBackup(broken)).toThrow(/coinciden/);
    expect(await db.clients.count()).toBe(1);
  });
});
