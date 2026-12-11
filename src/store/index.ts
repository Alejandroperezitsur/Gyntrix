// ============================================
// GYNTRIX - STORE (Zustand)
// © APV Labs - Propiedad intelectual de APV Labs
// ============================================

import type { GymBackup } from '@/db/backup';
import { create } from 'zustand';
import type { 
  GymConfig, 
  Client, 
  Routine, 
  WorkoutSession, 
  View, 
  ClientAnalytics,
  ExerciseProgress,
  ProgressStatus 
} from '@/types';
import { db } from '@/db';

// ============================================
// ESTADO DE LA APLICACIÓN
// ============================================
interface AppStore {
  // --- Estado UI ---
  currentView: View;
  selectedClientId: string | null;
  isLoading: boolean;
  error: string | null;
  
  // --- Datos ---
  gymConfig: GymConfig | null;
  clients: Client[];
  routines: Routine[];
  workouts: WorkoutSession[];
  
  // --- Acciones UI ---
  setView: (view: View) => void;
  selectClient: (clientId: string | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  
  // --- Acciones Config ---
  loadConfig: () => Promise<void>;
  saveConfig: (config: Omit<GymConfig, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  
  // --- Acciones Clientes ---
  loadClients: () => Promise<void>;
  createClient: (client: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateClient: (client: Client) => Promise<void>;
  deleteClient: (id: string) => Promise<void>;
  getClientById: (id: string) => Client | undefined;
  
  // --- Acciones Rutinas ---
  loadRoutines: (clientId: string) => Promise<void>;
  createRoutine: (routine: Omit<Routine, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateRoutine: (routine: Routine) => Promise<void>;
  deleteRoutine: (id: string) => Promise<void>;
  getRoutinesByClient: (clientId: string) => Routine[];
  
  // --- Acciones Entrenamientos ---
  loadWorkouts: (clientId: string) => Promise<void>;
  createWorkout: (workout: Omit<WorkoutSession, 'id' | 'createdAt'>) => Promise<void>;
  deleteWorkout: (id: string) => Promise<void>;
  getWorkoutsByClient: (clientId: string) => WorkoutSession[];
  
  // --- Análisis ---
  getClientAnalytics: (clientId: string) => Promise<ClientAnalytics>;
  getExerciseProgress: (clientId: string, exerciseName: string) => Promise<ExerciseProgress>;
  
  // --- Backup ---
  exportData: () => ReturnType<typeof db.exportAllData>;
  importData: (data: GymBackup) => Promise<void>;
  resetAll: () => Promise<void>;
}

// ============================================
// HELPERS DE ANÁLISIS
// ============================================
function analyzeExerciseProgress(
  history: { date: Date; weight: number; reps: number }[]
): { status: ProgressStatus; trend: 'up' | 'down' | 'flat' } {
  if (history.length < 2) {
    return { status: 'stable', trend: 'flat' };
  }

  // Ordenar por fecha (más reciente primero)
  const sorted = [...history].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const latest = sorted[0];
  const previous = sorted[1];
  const threeSessionsAgo = sorted[2];

  // Calcular volumen (peso × reps)
  const latestVolume = latest.weight * latest.reps;
  const previousVolume = previous.weight * previous.reps;

  // Detectar progreso
  if (latestVolume > previousVolume) {
    return { status: 'progress', trend: 'up' };
  }

  // Detectar estancamiento (3 sesiones sin mejora)
  if (threeSessionsAgo) {
    const threeAgoVolume = threeSessionsAgo.weight * threeSessionsAgo.reps;
    if (latestVolume <= threeAgoVolume) {
      return { status: 'stalled', trend: 'flat' };
    }
  }

  return { status: 'stable', trend: latestVolume === previousVolume ? 'flat' : 'down' };
}

// ============================================
// STORE PRINCIPAL
// ============================================
export const useAppStore = create<AppStore>((set, get) => ({
  // --- Estado inicial ---
  currentView: 'setup',
  selectedClientId: null,
  isLoading: false,
  error: null,
  gymConfig: null,
  clients: [],
  routines: [],
  workouts: [],

  // --- Acciones UI ---
  setView: (view) => set({ currentView: view }),
  selectClient: (clientId) => set({ selectedClientId: clientId }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),

  // --- Configuración ---
  loadConfig: async () => {
    try {
      set({ isLoading: true, error: null });
      const config = await db.getConfig();
      if (config) {
        set({ gymConfig: config, currentView: 'clients' });
      } else {
        set({ gymConfig: null, currentView: 'setup' });
      }
    } catch (err) {
      set({ error: 'Error al cargar configuración' });
    } finally {
      set({ isLoading: false });
    }
  },

  saveConfig: async (config) => {
    try {
      set({ isLoading: true, error: null });
      const now = new Date();
      const newConfig: GymConfig = {
        ...config,
        id: 'main',
        createdAt: now,
        updatedAt: now,
      };
      await db.saveConfig(newConfig);
      set({ gymConfig: newConfig, currentView: 'clients' });
    } catch (err) {
      set({ error: 'Error al guardar configuración' });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  // --- Clientes ---
  loadClients: async () => {
    try {
      set({ isLoading: true, error: null });
      const clients = await db.getAllClients();
      set({ clients });
    } catch (err) {
      set({ error: 'Error al cargar clientes' });
    } finally {
      set({ isLoading: false });
    }
  },

  createClient: async (client) => {
    try {
      set({ isLoading: true, error: null });
      const now = new Date();
      const newClient: Client = {
        ...client,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      };
      await db.createClient(newClient);
      set((state) => ({ clients: [...state.clients, newClient] }));
    } catch (err) {
      set({ error: 'Error al crear cliente' });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  updateClient: async (client) => {
    try {
      set({ isLoading: true, error: null });
      await db.updateClient(client);
      set((state) => ({
        clients: state.clients.map((c) => (c.id === client.id ? client : c)),
      }));
    } catch (err) {
      set({ error: 'Error al actualizar cliente' });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  deleteClient: async (id) => {
    try {
      set({ isLoading: true, error: null });
      await db.deleteClient(id);
      set((state) => ({
        clients: state.clients.filter((c) => c.id !== id),
        routines: state.routines.filter((r) => r.clientId !== id),
        workouts: state.workouts.filter((w) => w.clientId !== id),
      }));
    } catch (err) {
      set({ error: 'Error al eliminar cliente' });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  getClientById: (id) => {
    return get().clients.find((c) => c.id === id);
  },

  // --- Rutinas ---
  loadRoutines: async (clientId) => {
    try {
      set({ isLoading: true, error: null });
      const routines = await db.getRoutinesByClient(clientId);
      set({ routines });
    } catch (err) {
      set({ error: 'Error al cargar rutinas' });
    } finally {
      set({ isLoading: false });
    }
  },

  createRoutine: async (routine) => {
    try {
      set({ isLoading: true, error: null });
      const now = new Date();
      const newRoutine: Routine = {
        ...routine,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      };
      await db.createRoutine(newRoutine);
      set((state) => ({ routines: [...state.routines, newRoutine] }));
    } catch (err) {
      set({ error: 'Error al crear rutina' });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  updateRoutine: async (routine) => {
    try {
      set({ isLoading: true, error: null });
      await db.updateRoutine(routine);
      set((state) => ({
        routines: state.routines.map((r) => (r.id === routine.id ? routine : r)),
      }));
    } catch (err) {
      set({ error: 'Error al actualizar rutina' });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  deleteRoutine: async (id) => {
    try {
      set({ isLoading: true, error: null });
      await db.deleteRoutine(id);
      set((state) => ({
        routines: state.routines.filter((r) => r.id !== id),
      }));
    } catch (err) {
      set({ error: 'Error al eliminar rutina' });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  getRoutinesByClient: (clientId) => {
    return get().routines.filter((r) => r.clientId === clientId);
  },

  // --- Entrenamientos ---
  loadWorkouts: async (clientId) => {
    try {
      set({ isLoading: true, error: null });
      const workouts = await db.getWorkoutsByClient(clientId);
      set({ workouts });
    } catch (err) {
      set({ error: 'Error al cargar entrenamientos' });
    } finally {
      set({ isLoading: false });
    }
  },

  createWorkout: async (workout) => {
    try {
      set({ isLoading: true, error: null });
      const now = new Date();
      const newWorkout: WorkoutSession = {
        ...workout,
        id: crypto.randomUUID(),
        createdAt: now,
      };
      await db.createWorkout(newWorkout);
      set((state) => ({ workouts: [newWorkout, ...state.workouts] }));
    } catch (err) {
      set({ error: 'Error al crear entrenamiento' });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  deleteWorkout: async (id) => {
    try {
      set({ isLoading: true, error: null });
      await db.deleteWorkout(id);
      set((state) => ({
        workouts: state.workouts.filter((w) => w.id !== id),
      }));
    } catch (err) {
      set({ error: 'Error al eliminar entrenamiento' });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  getWorkoutsByClient: (clientId) => {
    return get().workouts.filter((w) => w.clientId === clientId);
  },

  // --- Análisis ---
  getClientAnalytics: async (clientId): Promise<ClientAnalytics> => {
    const workouts = await db.getWorkoutsByClient(clientId);
    const client = get().getClientById(clientId);
    
    if (!workouts.length || !client) {
      return {
        clientId,
        totalWorkouts: 0,
        strongestExercise: null,
        stalledExercises: [],
        progressRate: 0,
        lastWorkoutDate: null,
      };
    }

    // Encontrar ejercicio más fuerte
    const exerciseMaxWeights: Record<string, number> = {};
    for (const workout of workouts) {
      for (const exercise of workout.exercises) {
        const currentMax = exerciseMaxWeights[exercise.exerciseName] || 0;
        if (exercise.weight > currentMax) {
          exerciseMaxWeights[exercise.exerciseName] = exercise.weight;
        }
      }
    }

    let strongestExercise = null;
    let maxWeight = 0;
    for (const [name, weight] of Object.entries(exerciseMaxWeights)) {
      if (weight > maxWeight) {
        maxWeight = weight;
        strongestExercise = { name, maxWeight: weight };
      }
    }

    // Detectar ejercicios estancados
    const stalledExercises: string[] = [];
    for (const exerciseName of Object.keys(exerciseMaxWeights)) {
      const history = await db.getExerciseHistory(clientId, exerciseName, 3);
      if (history.length >= 3) {
        const analysis = analyzeExerciseProgress(history);
        if (analysis.status === 'stalled') {
          stalledExercises.push(exerciseName);
        }
      }
    }

    // Calcular tasa de progreso
    const firstWorkout = workouts[workouts.length - 1];
    const lastWorkout = workouts[0];
    const daysDiff = Math.max(1, 
      (new Date(lastWorkout.date).getTime() - new Date(firstWorkout.date).getTime()) / (1000 * 60 * 60 * 24)
    );
    const progressRate = (workouts.length / daysDiff) * 7; // Entrenamientos por semana

    return {
      clientId,
      totalWorkouts: workouts.length,
      strongestExercise,
      stalledExercises,
      progressRate: Math.round(progressRate * 10) / 10,
      lastWorkoutDate: lastWorkout.date,
    };
  },

  getExerciseProgress: async (clientId, exerciseName): Promise<ExerciseProgress> => {
    const history = await db.getExerciseHistory(clientId, exerciseName, 10);
    const analysis = analyzeExerciseProgress(history);

    return {
      exerciseId: exerciseName,
      exerciseName,
      status: analysis.status,
      lastSessions: history.slice(0, 3),
      trend: analysis.trend,
    };
  },

  // --- Backup ---
  exportData: async () => {
    return await db.exportAllData();
  },

  importData: async (data) => {
    try {
      set({ isLoading: true, error: null });
      await db.importAllData(data);
      await get().loadConfig();
      await get().loadClients();
      const selectedId = get().selectedClientId;
      if (selectedId) {
        await get().loadRoutines(selectedId);
        await get().loadWorkouts(selectedId);
      }
    } catch (err) {
      set({ error: 'Error al importar datos' });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  resetAll: async () => {
    try {
      set({ isLoading: true, error: null });
      await db.resetAllData();
      set({
        gymConfig: null,
        clients: [],
        routines: [],
        workouts: [],
        currentView: 'setup',
        selectedClientId: null,
      });
    } catch (err) {
      set({ error: 'Error al resetear datos' });
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },
}));
