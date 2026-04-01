// ============================================
// GYNTRIX - SESIÓN DE ENTRENAMIENTO
// © APV Labs - Propiedad intelectual de APV Labs
// ============================================

import { useState, useEffect } from 'react';
import { Play, Check, X, Clock, Dumbbell, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAppStore } from '@/store';
import { useSelectedClient, useClientRoutines } from '@/hooks';
import { EmptyState } from '@/components/EmptyState';
// Validaciones inline para evitar imports no usados
import type { ExerciseLog } from '@/types';

interface WorkoutSessionProps {
  onComplete: () => void;
  onCancel: () => void;
}

export function WorkoutSession({ onComplete, onCancel }: WorkoutSessionProps) {
  const { clientId, client } = useSelectedClient();
  const { routines, hasRoutines } = useClientRoutines(clientId);
  const { createWorkout, isLoading } = useAppStore();
  
  const [selectedRoutineId, setSelectedRoutineId] = useState<string>('');
  const [exerciseLogs, setExerciseLogs] = useState<Record<string, ExerciseLog>>({});
  const [expandedExercises, setExpandedExercises] = useState<Set<string>>(new Set());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [startTime] = useState<Date>(new Date());
  const [elapsedTime, setElapsedTime] = useState(0);

  const selectedRoutine = routines.find(r => r.id === selectedRoutineId);

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime(Math.floor((new Date().getTime() - startTime.getTime()) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [startTime]);

  useEffect(() => {
    if (selectedRoutine) {
      const initialLogs: Record<string, ExerciseLog> = {};
      selectedRoutine.exercises.forEach(ex => {
        initialLogs[ex.id] = {
          exerciseId: ex.id,
          exerciseName: ex.name,
          weight: 0,
          reps: ex.targetReps,
          sets: ex.sets,
        };
      });
      setExerciseLogs(initialLogs);
      setExpandedExercises(new Set(selectedRoutine.exercises.map(e => e.id)));
    }
  }, [selectedRoutine]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const updateExerciseLog = (exerciseId: string, field: keyof ExerciseLog, value: any) => {
    setExerciseLogs(prev => ({
      ...prev,
      [exerciseId]: {
        ...prev[exerciseId],
        [field]: value
      }
    }));
  };

  const toggleExpand = (exerciseId: string) => {
    const newExpanded = new Set(expandedExercises);
    if (newExpanded.has(exerciseId)) {
      newExpanded.delete(exerciseId);
    } else {
      newExpanded.add(exerciseId);
    }
    setExpandedExercises(newExpanded);
  };

  const handleComplete = async () => {
    if (!clientId || !selectedRoutineId) return;

    setErrors({});

    // Validar logs
    const validationErrors: string[] = [];
    Object.entries(exerciseLogs).forEach(([, log]) => {
      if (log.weight < 0) {
        validationErrors.push(`${log.exerciseName}: peso inválido`);
      }
      if (log.reps < 1) {
        validationErrors.push(`${log.exerciseName}: reps inválidas`);
      }
    });

    if (validationErrors.length > 0) {
      setErrors({ exercises: validationErrors[0] });
      return;
    }

    try {
      await createWorkout({
        clientId,
        routineId: selectedRoutineId,
        date: new Date(),
        exercises: Object.values(exerciseLogs),
      });
      onComplete();
    } catch (err) {
      setErrors({ submit: 'Error al guardar el entrenamiento' });
    }
  };

  if (!hasRoutines) {
    return (
      <div className="space-y-6">
        <EmptyState
          title="Sin rutinas disponibles"
          description="Crea una rutina primero para poder entrenar"
          icon={<Dumbbell className="w-12 h-12 text-slate-300" />}
        />
        <div className="flex justify-center">
          <Button onClick={onCancel} variant="outline">
            Volver
          </Button>
        </div>
      </div>
    );
  }

  if (!selectedRoutine) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Play className="w-5 h-5" />
              Iniciar entrenamiento
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Selecciona una rutina</Label>
              <Select value={selectedRoutineId} onValueChange={setSelectedRoutineId}>
                <SelectTrigger className="h-12">
                  <SelectValue placeholder="Elige una rutina" />
                </SelectTrigger>
                <SelectContent>
                  {routines.map(routine => (
                    <SelectItem key={routine.id} value={routine.id}>
                      {routine.name} ({routine.day})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-3">
              <Button onClick={onCancel} variant="outline" className="flex-1">
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header de sesión */}
      <Card 
        className="sticky top-20 z-30"
        style={{ borderColor: 'var(--gym-primary, #3b82f6)' }}
      >
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-lg">{selectedRoutine.name}</h2>
              <p className="text-sm text-slate-500">{client?.name}</p>
            </div>
            <div 
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-white font-mono text-lg"
              style={{ backgroundColor: 'var(--gym-primary, #3b82f6)' }}
            >
              <Clock className="w-5 h-5" />
              {formatTime(elapsedTime)}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Ejercicios */}
      <div className="space-y-3">
        {selectedRoutine.exercises.map((exercise, index) => {
          const log = exerciseLogs[exercise.id];
          const isExpanded = expandedExercises.has(exercise.id);
          
          if (!log) return null;

          return (
            <Card key={exercise.id} className={isExpanded ? 'ring-2 ring-blue-500' : ''}>
              <CardHeader 
                className="p-4 cursor-pointer"
                onClick={() => toggleExpand(exercise.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span 
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
                      style={{ backgroundColor: 'var(--gym-primary, #3b82f6)' }}
                    >
                      {index + 1}
                    </span>
                    <div>
                      <CardTitle className="text-base">{exercise.name}</CardTitle>
                      <p className="text-sm text-slate-500">
                        Objetivo: {exercise.sets} series × {exercise.targetReps} reps
                      </p>
                    </div>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400" />
                  )}
                </div>
              </CardHeader>
              
              {isExpanded && (
                <CardContent className="px-4 pb-4 pt-0">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Peso (kg)</Label>
                      <Input
                        type="number"
                        step="0.5"
                        value={log.weight || ''}
                        onChange={(e) => updateExerciseLog(exercise.id, 'weight', Number(e.target.value))}
                        className="h-12 text-lg text-center"
                        placeholder="0"
                        min="0"
                        autoFocus={index === 0}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Reps</Label>
                      <Input
                        type="number"
                        value={log.reps || ''}
                        onChange={(e) => updateExerciseLog(exercise.id, 'reps', Number(e.target.value))}
                        className="h-12 text-lg text-center"
                        placeholder="0"
                        min="1"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Series</Label>
                      <Input
                        type="number"
                        value={log.sets || ''}
                        onChange={(e) => updateExerciseLog(exercise.id, 'sets', Number(e.target.value))}
                        className="h-12 text-lg text-center"
                        placeholder="0"
                        min="1"
                      />
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>

      {errors.exercises && (
        <p className="text-sm text-red-500 text-center">{errors.exercises}</p>
      )}

      {errors.submit && (
        <p className="text-sm text-red-500 text-center">{errors.submit}</p>
      )}

      {/* Botones de acción */}
      <div className="flex gap-3 pt-4">
        <Button 
          onClick={onCancel} 
          variant="outline" 
          className="flex-1 h-14"
        >
          <X className="w-5 h-5 mr-2" />
          Cancelar
        </Button>
        <Button 
          onClick={handleComplete}
          disabled={isLoading}
          className="flex-1 h-14 text-lg"
          style={{ backgroundColor: 'var(--gym-secondary, #10b981)' }}
        >
          <Check className="w-5 h-5 mr-2" />
          {isLoading ? 'Guardando...' : 'Finalizar'}
        </Button>
      </div>
    </div>
  );
}
