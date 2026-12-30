// ============================================
// GYNTRIX - SESIÓN DE ENTRENAMIENTO
// © Alejandro Pérez Vázquez
// ============================================

import { useState, useEffect, useRef } from 'react';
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
import { db } from '@/db';
import { useSelectedClient } from '@/hooks';
import { EmptyState } from '@/components/EmptyState';
// Validaciones inline para evitar imports no usados
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction,
} from '@/components/ui/alert-dialog';
import type { ExerciseLog, Routine, WorkoutDraft, WorkoutSession as CompletedWorkout } from '@/types';

function logError(log: ExerciseLog) {
  if (!Number.isFinite(log.weight) || log.weight < 0) return 'Ingresa un peso de 0 kg o más.';
  if (!Number.isInteger(log.reps) || log.reps < 1 || !Number.isInteger(log.sets) || log.sets < 1) {
    return 'Ingresa números enteros de al menos 1 para reps y series.';
  }
}

interface WorkoutSessionProps {
  onComplete: () => void;
  onCancel: () => void;
}

export function WorkoutSession({ onComplete, onCancel }: WorkoutSessionProps) {
  const { clientId, client } = useSelectedClient();
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [history, setHistory] = useState<CompletedWorkout[]>([]);
  const [readAttempt, setReadAttempt] = useState(0);
  const [readError, setReadError] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saving' | 'saved' | 'failed'>('saved');
  const [isLoading, setIsLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const persistedId = useRef<string | undefined>(undefined);
  const latestDraft = useRef<WorkoutDraft | undefined>(undefined);
  const [draft, setDraft] = useState<WorkoutDraft>();
  const busy = useRef(false);
  
  const selectedRoutineId = draft?.routineId ?? '';
  const exerciseLogs = draft?.logs ?? {};
  const [activeExercise, setActiveExercise] = useState<string>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const startTime = draft?.startedAt;
  const [elapsedTime, setElapsedTime] = useState(0);

  const selectedRoutine = routines.find(r => r.id === selectedRoutineId);
  const completedIds = draft?.completedExerciseIds ?? [];
  const completedLogs = completedIds.flatMap(id => exerciseLogs[id] ? [exerciseLogs[id]] : []);
  const exerciseCount = Object.keys(exerciseLogs).length;
  const canFinish = completedLogs.length > 0 && !isLoading && saveStatus !== 'failed';
  const [reviewOpen, setReviewOpen] = useState(false);

  useEffect(() => {
    if (!startTime) return;
    const timer = setInterval(() => {
      setElapsedTime(Math.floor((new Date().getTime() - startTime.getTime()) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [startTime]);

  useEffect(() => {
    let active = true;
    setLoaded(false);
    setReadError(false);
    if (!clientId) { setLoaded(true); return; }

    void Promise.all([
      db.drafts.get(clientId),
      db.getRoutinesByClient(clientId),
      db.getWorkoutsByClient(clientId),
    ]).then(([saved, clientRoutines, previousWorkouts]) => {
      if (!active) return;
      latestDraft.current = saved;
      persistedId.current = saved?.id;
      setDraft(saved);
      setRoutines(clientRoutines);
      setHistory(previousWorkouts);
      setActiveExercise(saved?.lastExerciseId ?? clientRoutines.find(routine => routine.id === saved?.routineId)?.exercises[0]?.id);
      setSaveStatus('saved');
      setLoaded(true);
    }).catch(() => {
      if (active) setReadError(true);
    });
    return () => { active = false; };
  }, [clientId, readAttempt]);

  const lastSave = useRef<Promise<unknown>>(Promise.resolve());

  function keepDraft(next: WorkoutDraft) {
    latestDraft.current = next;
    setDraft(next);
    setSaveStatus('saving');
    const saving = db.transaction('rw', db.drafts, async () => {
      const existing = await db.drafts.get(next.clientId);
      if (existing ? existing.id !== next.id : persistedId.current === next.id) {
        throw new Error('El borrador cambió en otra pestaña');
      }
      await db.drafts.put(next);
    });
    lastSave.current = saving;
    void saving.then(() => {
      persistedId.current = next.id;
      if (lastSave.current === saving) setSaveStatus('saved');
    }, () => {
      if (lastSave.current === saving) setSaveStatus('failed');
    });
  }

  function startWorkout(routine: Routine) {
    if (!clientId || latestDraft.current) return;
    const logs = Object.fromEntries(routine.exercises.map(ex => [ex.id, {
      exerciseId: ex.id, exerciseName: ex.name, weight: 0, reps: ex.targetReps, sets: ex.sets,
    }]));
    const firstExercise = routine.exercises[0]?.id;
    keepDraft({ id: crypto.randomUUID(), clientId, routineId: routine.id, startedAt: new Date(), logs, lastExerciseId: firstExercise });
    setActiveExercise(firstExercise);
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  function updateExerciseLog(exerciseId: string, field: 'weight' | 'reps' | 'sets', value: number) {
    const current = latestDraft.current;
    if (!current || busy.current) return;
    setErrors({});
    keepDraft({
      ...current, lastExerciseId: exerciseId,
      logs: { ...current.logs, [exerciseId]: { ...current.logs[exerciseId], [field]: value } },
    });
  }

  function openExercise(exerciseId: string) {
    const current = latestDraft.current;
    if (activeExercise === exerciseId) {
      setActiveExercise(undefined);
      return;
    }
    setActiveExercise(exerciseId);
    if (current && !busy.current && current.lastExerciseId !== exerciseId) {
      keepDraft({ ...current, lastExerciseId: exerciseId });
    }
  }

  function toggleCompleted(exerciseId: string) {
    const current = latestDraft.current;
    if (!current || busy.current) return;
    const ids = current.completedExerciseIds ?? [];
    if (ids.includes(exerciseId)) {
      setErrors({});
      keepDraft({ ...current, completedExerciseIds: ids.filter(id => id !== exerciseId) });
      return;
    }
    const error = logError(current.logs[exerciseId]);
    if (error) {
      setErrors({ [exerciseId]: error });
      return;
    }
    setErrors({});
    keepDraft({ ...current, completedExerciseIds: [...ids, exerciseId] });
  }

  const handleComplete = async () => {
    const current = latestDraft.current;
    if (!current || busy.current || !current.completedExerciseIds?.length) return;
    const invalidId = current.completedExerciseIds.find(id => logError(current.logs[id]));
    if (invalidId) {
      setActiveExercise(invalidId);
      setErrors({ [invalidId]: logError(current.logs[invalidId]) ?? '' });
      return;
    }
    setErrors({});
    busy.current = true;
    setIsLoading(true);
    try {
      await lastSave.current;
      await db.finishDraft(current);
      onComplete();
    } catch {
      setErrors({ submit: 'Error al guardar el entrenamiento' });
    } finally {
      busy.current = false;
      setIsLoading(false);
    }
  };

  if (readError) return (
    <div className="rounded-xl border bg-white p-4 space-y-3">
      <p role="alert">No se pudo cargar el entrenamiento.</p>
      <Button variant="outline" className="min-h-11" onClick={() => setReadAttempt(value => value + 1)}>Reintentar</Button>
    </div>
  );

  if (!loaded) return (
    <div className="space-y-3" role="status">
      <span className="sr-only">Cargando entrenamiento…</span>
      <Skeleton className="h-24 rounded-xl motion-reduce:animate-none" />
      <Skeleton className="h-44 rounded-xl motion-reduce:animate-none" />
      <Skeleton className="h-20 rounded-xl motion-reduce:animate-none" />
    </div>
  );

  if (routines.length === 0) {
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
              <Select value={selectedRoutineId} onValueChange={id => { const routine = routines.find(item => item.id === id); if (routine) startWorkout(routine); }}>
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
              <p className="text-sm text-slate-600">{client?.name}</p>
              <p className="mt-2 text-sm font-semibold text-cyan-900" aria-live="polite">
                {completedLogs.length} de {exerciseCount} realizados
              </p>
              <p role="status" className="mt-1 text-xs text-slate-600">
                {saveStatus === 'saving' ? 'Guardando…' : saveStatus === 'saved' ? 'Guardado en este dispositivo' : 'Borrador sin guardar'}
              </p>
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
          const isExpanded = activeExercise === exercise.id;
          const isComplete = completedIds.includes(exercise.id);
          const exerciseName = exercise.name.trim().toLocaleLowerCase();
          const previous = history.find(workout => workout.exercises.some(entry =>
            entry.exerciseId === exercise.id || entry.exerciseName.trim().toLocaleLowerCase() === exerciseName,
          ));
          const previousLog = previous?.exercises.find(entry =>
            entry.exerciseId === exercise.id || entry.exerciseName.trim().toLocaleLowerCase() === exerciseName,
          );
          
          if (!log) return null;

          return (
            <Card key={exercise.id} className={
              isExpanded ? 'gap-0 py-2 ring-2 ring-cyan-700' : 'gap-0 py-0'
            }>
              <button type="button" className="w-full min-h-11 p-4 text-left" aria-expanded={isExpanded}
                onClick={() => openExercise(exercise.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span 
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
                      style={{ backgroundColor: 'var(--gym-primary, #3b82f6)' }}
                    >
                      {isComplete ? <Check className="size-4" aria-hidden="true" /> : index + 1}
                    </span>
                    <div>
                      <CardTitle className="text-base">{exercise.name}</CardTitle>
                      {isComplete && <span className="text-xs font-semibold text-cyan-900">Realizado</span>}
                      <p className="text-sm text-slate-500">
                        {isExpanded
                          ? `Objetivo: ${exercise.sets} series × ${exercise.targetReps} reps`
                          : `${log.weight} kg · ${log.sets} × ${log.reps}`}
                      </p>
                    </div>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-slate-500" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-500" />
                  )}
                </div>
              </button>
              
              {isExpanded && (
                <CardContent className="workout-fields px-4 pb-4 pt-0 space-y-4">
                  {previous && previousLog ? (
                    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                      <p className="text-xs font-medium text-slate-600">
                        Última sesión · {new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short' }).format(previous.date)}
                      </p>
                      <p className="text-sm font-semibold text-slate-900">{previousLog.weight} kg · {previousLog.reps} reps · {previousLog.sets} series</p>
                      <Button variant="ghost" className="min-h-11 px-0 text-cyan-900" onClick={() => {
                        const current = latestDraft.current;
                        if (!current || busy.current) return;
                        const { weight, reps, sets } = previousLog;
                        keepDraft({ ...current, lastExerciseId: exercise.id, logs: { ...current.logs, [exercise.id]: { ...log, weight, reps, sets } } });
                      }}>
                        Usar valores anteriores
                      </Button>
                    </div>
                  ) : <p className="text-xs text-slate-600">Primera sesión de este ejercicio.</p>}
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Peso (kg)</Label>
                      <Input
                        type="number"
                        step="0.5"
                        value={log.weight || ''}
                        onChange={(e) => updateExerciseLog(exercise.id, 'weight', Number(e.target.value))}
                        className={`h-12 text-lg text-center ${errors[exercise.id] ? 'border-red-500' : ''}`}
                        placeholder="0"
                        min="0"
                        aria-label={exercise.name + ': peso en kg'}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Reps</Label>
                      <Input
                        type="number"
                        aria-label={exercise.name + ': repeticiones'}
                        value={log.reps || ''}
                        onChange={(e) => updateExerciseLog(exercise.id, 'reps', Number(e.target.value))}
                        className={`h-12 text-lg text-center ${errors[exercise.id] ? 'border-red-500' : ''}`}
                        placeholder="0"
                        min="1"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Series</Label>
                      <Input
                        type="number"
                        aria-label={exercise.name + ': series'}
                        value={log.sets || ''}
                        onChange={(e) => updateExerciseLog(exercise.id, 'sets', Number(e.target.value))}
                        className={`h-12 text-lg text-center ${errors[exercise.id] ? 'border-red-500' : ''}`}
                        placeholder="0"
                        min="1"
                      />
                    </div>
                  </div>
                  {errors[exercise.id] && <p role="alert" className="text-sm text-red-700">{errors[exercise.id]}</p>}
                  <Button type="button" aria-pressed={isComplete} variant={isComplete ? 'outline' : 'default'}
                    className="min-h-11 w-full transition-colors duration-200 motion-reduce:transition-none"
                    disabled={isLoading} onClick={() => toggleCompleted(exercise.id)}>
                    {isComplete ? 'Desmarcar ejercicio' : 'Marcar como realizado'}
                  </Button>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>

      {saveStatus === 'failed' && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2">
          <p role="alert" className="text-sm text-red-800">No se pudieron guardar los cambios del borrador.</p>
          <Button variant="ghost" className="min-h-11 px-0 text-red-800" onClick={() => {
            if (latestDraft.current) keepDraft(latestDraft.current);
          }}>Reintentar guardado</Button>
        </div>
      )}
      {errors.draft && <p role="alert" className="text-sm text-red-700">{errors.draft}</p>}
      {errors.submit && (
        <p className="text-sm text-red-500 text-center">{errors.submit}</p>
      )}

      <Button type="button" variant="ghost" className="min-h-11 text-red-700" disabled={isLoading}
        onClick={async () => {
          if (!clientId || busy.current || !confirm('¿Descartar este entrenamiento en curso?')) return;
          busy.current = true;
          setIsLoading(true);
          try {
            const draftId = latestDraft.current?.id;
            await db.transaction('rw', db.drafts, async () => {
              if ((await db.drafts.get(clientId))?.id === draftId) await db.drafts.delete(clientId);
            });
            onCancel();
          }
          catch { setErrors({ draft: 'No se pudo descartar el entrenamiento.' }); }
          finally { busy.current = false; setIsLoading(false); }
        }}>Descartar borrador</Button>
      {/* Botones de acción */}
      <div className="flex gap-3 pt-4">
        <Button 
          onClick={() => void lastSave.current.then(onCancel).catch(() => setErrors({ draft: 'El borrador todavía no se ha guardado.' }))}
          disabled={isLoading || saveStatus === 'failed'}
          variant="outline" 
          className="flex-1 h-14"
        >
          <X className="w-5 h-5 mr-2" />
          Guardar y salir
        </Button>
        {completedLogs.length === exerciseCount ? (
          <Button disabled={!canFinish} className="min-h-14 flex-1 bg-slate-900 text-white hover:bg-slate-800" onClick={handleComplete}>
            <Check className="size-4" aria-hidden="true" />
            {isLoading ? 'Guardando…' : 'Finalizar'}
          </Button>
        ) : (
          <AlertDialog open={reviewOpen} onOpenChange={setReviewOpen}>
            <AlertDialogTrigger asChild>
              <Button disabled={!canFinish} className="min-h-14 flex-1 bg-slate-900 text-white hover:bg-slate-800">
                <Check className="size-4" aria-hidden="true" />
                {isLoading ? 'Guardando…' : 'Finalizar'}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="max-h-[85dvh] overflow-y-auto">
              <AlertDialogHeader>
                <AlertDialogTitle>Finalizar entrenamiento parcial</AlertDialogTitle>
                <AlertDialogDescription>Se guardarán {completedLogs.length} de {exerciseCount} ejercicios.</AlertDialogDescription>
              </AlertDialogHeader>
              <ul className="space-y-2 rounded-lg bg-slate-50 p-3 text-sm">
                {completedLogs.map(log => (
                  <li key={log.exerciseId}>
                    <strong>{log.exerciseName}</strong>
                    <div>{log.weight} kg · {log.sets} series × {log.reps} reps</div>
                  </li>
                ))}
              </ul>
              <AlertDialogFooter>
                <AlertDialogCancel className="min-h-11">Volver al entrenamiento</AlertDialogCancel>
                <AlertDialogAction className="min-h-11" onClick={handleComplete}>Guardar sesión</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </div>
  );
}
