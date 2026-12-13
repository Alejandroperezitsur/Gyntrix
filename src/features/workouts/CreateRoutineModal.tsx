// ============================================
// GYNTRIX - CREAR RUTINA
// © Alejandro Pérez Vázquez
// ============================================

import { useState } from 'react';
import { Dumbbell, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAppStore } from '@/store';
import { useSelectedClient } from '@/hooks';
import type { Routine } from '@/types';
import { validateFields, validators, WEEKDAYS, COMMON_EXERCISES } from '@/utils';

interface CreateRoutineModalProps {
  isOpen: boolean;
  onClose: () => void;
  routine?: Routine | null;
}

interface ExerciseInput {
  id: string;
  name: string;
  sets: string;
  targetReps: string;
}

export function CreateRoutineModal({ isOpen, onClose, routine = null }: CreateRoutineModalProps) {
  if (!isOpen) return null;
  return <RoutineForm key={routine?.id ?? 'new-routine'} onClose={onClose} routine={routine} />;
}

function RoutineForm({ onClose, routine }: { onClose: () => void; routine: Routine | null }) {
  const { createRoutine, updateRoutine, isLoading } = useAppStore();
  const { clientId } = useSelectedClient();
  
  const [name, setName] = useState(routine?.name ?? '');
  const [day, setDay] = useState(routine?.day ?? '');
  const [exercises, setExercises] = useState<ExerciseInput[]>(routine?.exercises.map(exercise => ({ id: exercise.id, name: exercise.name, sets: String(exercise.sets), targetReps: String(exercise.targetReps) })) ?? [{ id: crypto.randomUUID(), name: '', sets: '3', targetReps: '10' }]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const addExercise = () => {
    setExercises([...exercises, {
      id: crypto.randomUUID(),
      name: '',
      sets: '3',
      targetReps: '10'
    }]);
  };

  const removeExercise = (id: string) => {
    if (exercises.length > 1) {
      setExercises(exercises.filter(e => e.id !== id));
    }
  };

  const updateExercise = (id: string, field: keyof ExerciseInput, value: string) => {
    setExercises(exercises.map(e => 
      e.id === id ? { ...e, [field]: value } : e
    ));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    if (!clientId) {
      setErrors({ submit: 'No hay cliente seleccionado' });
      return;
    }

    // Validar rutina
    const routineErrors = validateFields(
      { name: name.trim(), day },
      {
        name: [validators.required, validators.minLength(2)],
        day: [validators.required],
      }
    );

    // Validar ejercicios
    const exerciseErrors: string[] = [];
    exercises.forEach((ex, idx) => {
      if (!ex.name.trim()) {
        exerciseErrors.push(`Ejercicio ${idx + 1}: nombre requerido`);
      }
      const setsError = validators.validSets(Number(ex.sets));
      if (setsError) {
        exerciseErrors.push(`Ejercicio ${idx + 1}: ${setsError}`);
      }
      const repsError = validators.validReps(Number(ex.targetReps));
      if (repsError) {
        exerciseErrors.push(`Ejercicio ${idx + 1}: ${repsError}`);
      }
    });

    if (routineErrors.length > 0 || exerciseErrors.length > 0) {
      const errorMap: Record<string, string> = {};
      routineErrors.forEach(err => {
        errorMap[err.field] = err.message;
      });
      if (exerciseErrors.length > 0) {
        errorMap.exercises = exerciseErrors[0];
      }
      setErrors(errorMap);
      return;
    }

    try {
      const updated = {
        clientId,
        name: name.trim(),
        day,
        exercises: exercises.map(e => ({
          id: routine?.exercises.find(previous => previous.id === e.id)?.id ?? crypto.randomUUID(),
          name: e.name.trim(),
          sets: Number(e.sets),
          targetReps: Number(e.targetReps),
        })),
      };
      if (routine) await updateRoutine({ ...routine, ...updated });
      else await createRoutine(updated);
      
      // Reset form
      setName('');
      setDay('');
      setExercises([{ id: '1', name: '', sets: '3', targetReps: '10' }]);
      onClose();
    } catch {
      setErrors({ submit: 'Error al crear la rutina' });
    }
  };

  const handleClose = () => {
    setName('');
    setDay('');
    setExercises([{ id: '1', name: '', sets: '3', targetReps: '10' }]);
    setErrors({});
    onClose();
  };

  return (
    <Dialog open onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Dumbbell className="w-5 h-5" />
              {routine ? 'Editar rutina' : 'Nueva rutina'}
            </DialogTitle>
            <DialogDescription>
              {routine ? 'Actualiza el plan de entrenamiento' : 'Crea una rutina de entrenamiento'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Nombre y día */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="routine-name">
                  Nombre <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="routine-name"
                  placeholder="Ej: Pecho y Tríceps"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={errors.name ? 'border-red-500' : ''}
                />
                {errors.name && (
                  <p className="text-sm text-red-500">{errors.name}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>
                  Día <span className="text-red-500">*</span>
                </Label>
                <Select value={day} onValueChange={setDay}>
                  <SelectTrigger className={errors.day ? 'border-red-500' : ''}>
                    <SelectValue placeholder="Seleccionar" />
                  </SelectTrigger>
                  <SelectContent>
                    {WEEKDAYS.map(d => (
                      <SelectItem key={d.value} value={d.value}>
                        {d.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.day && (
                  <p className="text-sm text-red-500">{errors.day}</p>
                )}
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-4">
                <Label className="text-base">Ejercicios</Label>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm"
                  onClick={addExercise}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Agregar
                </Button>
              </div>

              {errors.exercises && (
                <p className="text-sm text-red-500 mb-3">{errors.exercises}</p>
              )}

              <div className="space-y-3">
                {exercises.map((exercise, index) => (
                  <div 
                    key={exercise.id} 
                    className="flex items-start gap-2 p-3 bg-slate-50 rounded-lg"
                  >
                    <span className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-xs font-medium text-slate-600 mt-2">
                      {index + 1}
                    </span>
                    <div className="flex-1 grid grid-cols-3 gap-2">
                      <div className="col-span-3 sm:col-span-1">
                        <Input
                          list={`common-exercises-${exercise.id}`}
                          placeholder="Nombre del ejercicio"
                          value={exercise.name}
                          onChange={(e) => updateExercise(exercise.id, 'name', e.target.value)}
                        />
                        <datalist id={`common-exercises-${exercise.id}`}>
                          {COMMON_EXERCISES.map(ex => <option key={ex} value={ex} />)}
                        </datalist>
                      </div>
                      <Input
                        type="number"
                        placeholder="Series"
                        value={exercise.sets}
                        onChange={(e) => updateExercise(exercise.id, 'sets', e.target.value)}
                        className="h-10"
                        min="1"
                        max="20"
                      />
                      <Input
                        type="number"
                        placeholder="Reps"
                        value={exercise.targetReps}
                        onChange={(e) => updateExercise(exercise.id, 'targetReps', e.target.value)}
                        className="h-10"
                        min="1"
                        max="100"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-red-500 mt-1"
                      onClick={() => removeExercise(exercise.id)}
                      disabled={exercises.length === 1}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {errors.submit && (
              <p className="text-sm text-red-500 text-center">{errors.submit}</p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
            <Button 
              type="submit" 
              disabled={isLoading}
              style={{ backgroundColor: 'var(--gym-primary, #3b82f6)' }}
            >
              {isLoading ? 'Guardando...' : routine ? 'Guardar cambios' : 'Guardar rutina'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
