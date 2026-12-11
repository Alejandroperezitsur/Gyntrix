// ============================================
// GYNTRIX - TIPOS COMPLETOS
// © APV Labs - Propiedad intelectual de APV Labs
// ============================================

// --- CONFIGURACIÓN WHITE-LABEL ---
export interface GymConfig {
  id: string;
  name: string;
  logo: string | null; // Base64
  primaryColor: string;
  secondaryColor: string;
  createdAt: Date;
  updatedAt: Date;
}

// --- CLIENTES ---
export interface Client {
  id: string;
  name: string;
  age: number;
  initialWeight: number;
  currentWeight: number;
  createdAt: Date;
  updatedAt: Date;
}

// --- RUTINAS ---
export interface Exercise {
  id: string;
  name: string;
  sets: number;
  targetReps: number;
}

export interface Routine {
  id: string;
  clientId: string;
  day: string; // Lunes, Martes, etc.
  name: string;
  exercises: Exercise[];
  createdAt: Date;
  updatedAt: Date;
}

// --- ENTRENAMIENTOS ---
export interface ExerciseLog {
  exerciseId: string;
  exerciseName: string;
  weight: number;
  reps: number;
  sets: number;
}

export interface WorkoutDraft {
  id: string;
  clientId: string;
  routineId: string;
  startedAt: Date;
  logs: Record<string, ExerciseLog>;
  lastExerciseId?: string;
  completedExerciseIds?: string[];
}

export interface WorkoutSession {
  id: string;
  clientId: string;
  routineId: string;
  date: Date;
  notes?: string;
  exercises: ExerciseLog[];
  createdAt: Date;
}

// --- ANÁLISIS DE PROGRESO ---
export type ProgressStatus = 'progress' | 'stable' | 'stalled';

export interface ExerciseProgress {
  exerciseId: string;
  exerciseName: string;
  status: ProgressStatus;
  lastSessions: {
    date: Date;
    weight: number;
    reps: number;
  }[];
  trend: 'up' | 'down' | 'flat';
}

export interface ClientAnalytics {
  clientId: string;
  totalWorkouts: number;
  strongestExercise: {
    name: string;
    maxWeight: number;
  } | null;
  stalledExercises: string[];
  progressRate: number; // Porcentaje de mejora general
  lastWorkoutDate: Date | null;
}

// --- UI/ESTADO ---
export type View = 'setup' | 'clients' | 'client-detail' | 'routines' | 'workout' | 'analytics' | 'settings';

export interface AppState {
  currentView: View;
  selectedClientId: string | null;
  isLoading: boolean;
  error: string | null;
}

// --- VALIDACIÓN ---
export interface ValidationError {
  field: string;
  message: string;
}

// --- EXPORT/IMPORT ---
export interface ExportData {
  version: string;
  exportedAt: string;
  gymConfig: GymConfig;
  clients: Client[];
  routines: Routine[];
  workouts: WorkoutSession[];
}
