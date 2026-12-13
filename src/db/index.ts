// ============================================
// GYNTRIX - BASE DE DATOS (Dexie.js)
// © Alejandro Pérez Vázquez
// ============================================

import { demoMode } from '@/demoMode';
import Dexie, { type Table } from 'dexie';
import type { GymBackup } from './backup';
import type { GymConfig, Client, Routine, WorkoutSession, WorkoutDraft } from '@/types';

export class GyntrixDB extends Dexie {
  gymConfig!: Table<GymConfig>;
  clients!: Table<Client>;
  routines!: Table<Routine>;
  workouts!: Table<WorkoutSession>;
  drafts!: Table<WorkoutDraft, string>;

  constructor() {
    super(demoMode ? 'GyntrixDemo' : 'GyntrixDB');
    
    this.version(1).stores({
      gymConfig: 'id',
      clients: 'id, name, createdAt',
      routines: 'id, clientId, day, createdAt',
      workouts: 'id, clientId, routineId, date, createdAt',
    });
    this.version(2).stores({ drafts: 'clientId, routineId' });
  }

  // ============================================
  // MÉTODOS DE CONFIGURACIÓN
  // ============================================
  
  async getConfig(): Promise<GymConfig | undefined> {
    return await this.gymConfig.get('main');
  }

  async saveConfig(config: Omit<GymConfig, 'id'>): Promise<void> {
    await this.gymConfig.put({ ...config, id: 'main' });
  }

  async hasConfig(): Promise<boolean> {
    const count = await this.gymConfig.count();
    return count > 0;
  }

  // ============================================
  // MÉTODOS DE CLIENTES
  // ============================================
  
  async getAllClients(): Promise<Client[]> {
    return await this.clients.orderBy('name').toArray();
  }

  async getClientById(id: string): Promise<Client | undefined> {
    return await this.clients.get(id);
  }

  async createClient(client: Client): Promise<void> {
    const exists = await this.clients.get(client.id);
    if (exists) {
      throw new Error(`Cliente con ID ${client.id} ya existe`);
    }
    await this.clients.put(client);
  }

  async updateClient(client: Client): Promise<void> {
    await this.clients.put({ ...client, updatedAt: new Date() });
  }

  async deleteClient(id: string): Promise<void> {
    // Eliminar en cascada: rutinas y entrenamientos
    await this.transaction('rw', this.clients, this.routines, this.workouts, this.drafts, async () => {
      await this.drafts.delete(id);
      await this.clients.delete(id);
      await this.routines.where('clientId').equals(id).delete();
      await this.workouts.where('clientId').equals(id).delete();
    });
  }

  async updateClientWeight(id: string, newWeight: number): Promise<void> {
    const client = await this.clients.get(id);
    if (client) {
      await this.clients.put({ 
        ...client, 
        currentWeight: newWeight,
        updatedAt: new Date() 
      });
    }
  }

  // ============================================
  // MÉTODOS DE RUTINAS
  // ============================================
  
  async getRoutinesByClient(clientId: string): Promise<Routine[]> {
    return await this.routines.where('clientId').equals(clientId).toArray();
  }

  async getRoutineById(id: string): Promise<Routine | undefined> {
    return await this.routines.get(id);
  }

  async createRoutine(routine: Routine): Promise<void> {
    await this.routines.put(routine);
  }

  async updateRoutine(routine: Routine): Promise<void> {
    await this.transaction('rw', this.routines, this.drafts, async () => {
      if (await this.drafts.where('routineId').equals(routine.id).first()) {
        throw new Error('No se puede editar una rutina en un entrenamiento activo');
      }
      await this.routines.put({ ...routine, updatedAt: new Date() });
    });
  }

  async deleteRoutine(id: string): Promise<void> {
    await this.transaction('rw', this.routines, this.drafts, async () => {
      if (await this.drafts.where('routineId').equals(id).first()) {
        throw new Error('No se puede eliminar una rutina en un entrenamiento activo');
      }
      await this.routines.delete(id);
    });
  }

  // ============================================
  // MÉTODOS DE ENTRENAMIENTOS
  // ============================================
  
  async getWorkoutsByClient(clientId: string): Promise<WorkoutSession[]> {
    return await this.workouts
      .where('clientId')
      .equals(clientId)
      .reverse()
      .sortBy('date');
  }

  async getWorkoutsByExercise(clientId: string, exerciseName: string): Promise<WorkoutSession[]> {
    const allWorkouts = await this.getWorkoutsByClient(clientId);
    return allWorkouts.filter(w => 
      w.exercises.some(e => e.exerciseName.toLowerCase() === exerciseName.toLowerCase())
    );
  }

  async getLastWorkoutsByClient(clientId: string, limit: number): Promise<WorkoutSession[]> {
    return await this.workouts
      .where('clientId')
      .equals(clientId)
      .reverse()
      .limit(limit)
      .sortBy('date');
  }

  async finishDraft(draft: WorkoutDraft): Promise<void> {
    await this.transaction('rw', this.drafts, this.workouts, async () => {
      const saved = await this.drafts.get(draft.clientId);
      if (saved?.id !== draft.id) throw new Error('El borrador ya cambió');
      const exercises = Object.values(saved.logs).filter(log => saved.completedExerciseIds?.includes(log.exerciseId));
      if (!exercises.length) throw new Error('Marca al menos un ejercicio como realizado');
      const date = new Date();
      await this.workouts.add({
        id: saved.id, clientId: saved.clientId, routineId: saved.routineId,
        date, createdAt: date, exercises,
      });
      await this.drafts.delete(saved.clientId);
    });
  }

  async createWorkout(workout: WorkoutSession): Promise<void> {
    await this.workouts.put(workout);
  }

  async deleteWorkout(id: string): Promise<void> {
    await this.workouts.delete(id);
  }

  async getWorkoutCountByClient(clientId: string): Promise<number> {
    return await this.workouts.where('clientId').equals(clientId).count();
  }

  // ============================================
  // MÉTODOS DE ANÁLISIS
  // ============================================
  
  async getExerciseHistory(
    clientId: string, 
    exerciseName: string, 
    limit: number = 10
  ): Promise<{ date: Date; weight: number; reps: number }[]> {
    const workouts = await this.getWorkoutsByClient(clientId);
    const history: { date: Date; weight: number; reps: number }[] = [];
    
    for (const workout of workouts) {
      const exercise = workout.exercises.find(
        e => e.exerciseName.toLowerCase() === exerciseName.toLowerCase()
      );
      if (exercise) {
        history.push({
          date: workout.date,
          weight: exercise.weight,
          reps: exercise.reps,
        });
      }
    }
    
    return history.slice(0, limit);
  }

  // ============================================
  // MÉTODOS DE BACKUP/RESTORE
  // ============================================
  
  async exportAllData() {
    return this.transaction('r', [this.gymConfig, this.clients, this.routines, this.workouts, this.drafts], async () => {
      const [gymConfig, clients, routines, workouts, drafts] = await Promise.all([
        this.getConfig(), this.clients.toArray(), this.routines.toArray(), this.workouts.toArray(), this.drafts.toArray(),
      ]);
      return {
        version: '2.0.0',
        exportedAt: new Date().toISOString(),
        gymConfig: gymConfig ?? null,
        clients, routines, workouts, drafts,
      };
    });
  }

  async importAllData(data: GymBackup): Promise<void> {
    await this.transaction('rw', [this.gymConfig, this.clients, this.routines, this.workouts, this.drafts], async () => {
      await this.drafts.clear();
      await this.gymConfig.clear();
      await this.clients.clear();
      await this.routines.clear();
      await this.workouts.clear();

      if (data.gymConfig) await this.gymConfig.add(data.gymConfig);
      await this.clients.bulkAdd(data.clients);
      await this.routines.bulkAdd(data.routines);
      await this.workouts.bulkAdd(data.workouts);
      await this.drafts.bulkAdd(data.drafts);
    });
  }

  async resetAllData(): Promise<void> {
    await this.transaction('rw', [this.gymConfig, this.clients, this.routines, this.workouts, this.drafts], async () => {
      await this.drafts.clear();
      await this.gymConfig.clear();
      await this.clients.clear();
      await this.routines.clear();
      await this.workouts.clear();
    });
  }
}

// Instancia singleton de la base de datos
export const db = new GyntrixDB();
