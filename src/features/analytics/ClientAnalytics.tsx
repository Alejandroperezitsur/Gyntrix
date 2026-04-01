// ============================================
// GYNTRIX - ANÁLITICAS DEL CLIENTE
// © APV Labs - Propiedad intelectual de APV Labs
// ============================================

import { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Dumbbell, 
  Calendar, 
  Target,
  Award,
  AlertTriangle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppStore } from '@/store';
import { useSelectedClient, useClientWorkouts } from '@/hooks';
import { EmptyState } from '@/components/EmptyState';
import { ProgressIndicator } from '@/components/ProgressIndicator';
import { formatWeight } from '@/utils';
import type { ExerciseProgress } from '@/types';

export function ClientAnalytics() {
  const { clientId, client } = useSelectedClient();
  const { workouts, hasWorkouts } = useClientWorkouts(clientId);
  const { getClientAnalytics, getExerciseProgress } = useAppStore();
  
  const [analytics, setAnalytics] = useState<any>(null);
  const [exerciseProgress, setExerciseProgress] = useState<ExerciseProgress[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadAnalytics = async () => {
      if (!clientId) return;
      
      setIsLoading(true);
      const clientAnalytics = await getClientAnalytics(clientId);
      setAnalytics(clientAnalytics);

      // Cargar progreso de ejercicios
      const uniqueExercises = new Set<string>();
      workouts.forEach(w => {
        w.exercises.forEach(e => uniqueExercises.add(e.exerciseName));
      });

      const progressPromises = Array.from(uniqueExercises).map(exerciseName =>
        getExerciseProgress(clientId, exerciseName)
      );

      const progress = await Promise.all(progressPromises);
      setExerciseProgress(progress);
      setIsLoading(false);
    };

    loadAnalytics();
  }, [clientId, getClientAnalytics, getExerciseProgress, workouts.length]);

  if (!client) {
    return (
      <EmptyState
        title="Cliente no encontrado"
        description="Selecciona un cliente para ver sus análiticas"
      />
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-20 bg-slate-200 rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!hasWorkouts) {
    return (
      <EmptyState
        title="Sin datos de entrenamiento"
        description="Registra entrenamientos para ver el análisis de progreso"
        icon={<TrendingUp className="w-12 h-12 text-slate-300" />}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div 
          className="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl"
          style={{ backgroundColor: 'var(--gym-primary, #3b82f6)' }}
        >
          {client.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">{client.name}</h2>
          <p className="text-slate-500">Análisis de progreso</p>
        </div>
      </div>

      {/* Stats principales */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div 
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: 'var(--gym-primary, #3b82f6)' }}
              >
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold">{analytics?.totalWorkouts || 0}</p>
                <p className="text-sm text-slate-500">Entrenamientos</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div 
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: 'var(--gym-secondary, #10b981)' }}
              >
                <Target className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold">{analytics?.progressRate || 0}</p>
                <p className="text-sm text-slate-500">Entr./semana</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Ejercicio más fuerte */}
      {analytics?.strongestExercise && (
        <Card 
          className="border-l-4"
          style={{ borderLeftColor: 'var(--gym-secondary, #10b981)' }}
        >
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Award className="w-5 h-5 text-amber-500" />
              Ejercicio más fuerte
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-lg">{analytics.strongestExercise.name}</p>
                <p className="text-sm text-slate-500">Máximo registrado</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold" style={{ color: 'var(--gym-secondary, #10b981)' }}>
                  {formatWeight(analytics.strongestExercise.maxWeight)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Ejercicios estancados */}
      {analytics?.stalledExercises?.length > 0 && (
        <Card className="border-amber-200 bg-amber-50">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base text-amber-800">
              <AlertTriangle className="w-5 h-5" />
              Ejercicios estancados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-amber-700 mb-2">
              Estos ejercicios no han mejorado en las últimas 3 sesiones:
            </p>
            <div className="flex flex-wrap gap-2">
              {analytics.stalledExercises.map((exercise: string) => (
                <span 
                  key={exercise}
                  className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm font-medium"
                >
                  {exercise}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Progreso por ejercicio */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Progreso por ejercicio
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {exerciseProgress.map((progress) => (
              <div 
                key={progress.exerciseId}
                className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
              >
                <div className="flex-1">
                  <p className="font-medium">{progress.exerciseName}</p>
                  {progress.lastSessions.length > 0 && (
                    <p className="text-sm text-slate-500">
                      Último: {formatWeight(progress.lastSessions[0].weight)} × {progress.lastSessions[0].reps} reps
                    </p>
                  )}
                </div>
                <ProgressIndicator status={progress.status} size="sm" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Historial de peso */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Dumbbell className="w-5 h-5" />
            Evolución de peso corporal
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="text-center">
              <p className="text-sm text-slate-500">Inicial</p>
              <p className="text-xl font-bold">{formatWeight(client.initialWeight)}</p>
            </div>
            <div className="flex-1 mx-4">
              <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all"
                  style={{ 
                    backgroundColor: 'var(--gym-primary, #3b82f6)',
                    width: `${Math.min(100, (client.currentWeight / client.initialWeight) * 100)}%`
                  }}
                />
              </div>
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-500">Actual</p>
              <p className="text-xl font-bold">{formatWeight(client.currentWeight)}</p>
            </div>
          </div>
          {client.currentWeight !== client.initialWeight && (
            <div className={`text-center mt-3 text-sm font-medium ${
              client.currentWeight < client.initialWeight ? 'text-green-600' : 'text-red-600'
            }`}>
              {client.currentWeight < client.initialWeight ? '↓' : '↑'} 
              {' '}{Math.abs(client.currentWeight - client.initialWeight).toFixed(1)} kg
              {' '}desde el inicio
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
