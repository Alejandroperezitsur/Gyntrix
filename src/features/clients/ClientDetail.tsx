// ============================================
// GYNTRIX - DETALLE DE CLIENTE
// © Alejandro Pérez Vázquez
// ============================================

import { liveQuery } from 'dexie';
import { db } from '@/db';
import { useState, useEffect } from 'react';
import { 
  Dumbbell, 
  Calendar, 
  AlertTriangle,
  Plus,
  Play,
  BarChart3,
  Trash2,
  Edit
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppStore } from '@/store';
import { useSelectedClient, useClientRoutines, useClientWorkouts } from '@/hooks';
import { EmptyState } from '@/components/EmptyState';
import { formatDate, formatWeight, formatRelativeDate } from '@/utils';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import type { ClientAnalytics, Routine } from '@/types';

interface ClientDetailProps {
  onBack: () => void;
  onCreateRoutine: (routine?: Routine) => void;
  onStartWorkout: () => void;
  onViewAnalytics: () => void;
  onEditClient: () => void;
}

export function ClientDetail({ 
  onBack, 
  onCreateRoutine, 
  onStartWorkout,
  onViewAnalytics,
  onEditClient 
}: ClientDetailProps) {
  const { client, clientId } = useSelectedClient();
  const { routines, hasRoutines } = useClientRoutines(clientId);
  const { workouts, hasWorkouts, lastWorkout, totalWorkouts } = useClientWorkouts(clientId);
  const { deleteClient, getClientAnalytics } = useAppStore();
  const [activeDraftRoutineId, setActiveDraftRoutineId] = useState<string | null>(null);
  const hasDraft = activeDraftRoutineId !== null;
  const [routineToDelete, setRoutineToDelete] = useState<Routine | null>(null);
  const [routineError, setRoutineError] = useState('');
  const { deleteRoutine } = useAppStore();
  useEffect(() => {
    const subscription = liveQuery(() => clientId ? db.drafts.get(clientId) : undefined)
      .subscribe({ next: draft => setActiveDraftRoutineId(draft?.routineId ?? null), error: () => setActiveDraftRoutineId(null) });
    return () => subscription.unsubscribe();
  }, [clientId]);
  const [analytics, setAnalytics] = useState<ClientAnalytics | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (clientId) {
      getClientAnalytics(clientId).then(setAnalytics);
    }
  }, [clientId, getClientAnalytics, workouts.length]);

  if (!client) {
    return (
      <EmptyState
        title="Cliente no encontrado"
        description="El cliente seleccionado no existe"
        action={
          <Button onClick={onBack}>Volver a clientes</Button>
        }
      />
    );
  }

  const handleDelete = async () => {
    await deleteClient(client.id);
    onBack();
  };

  const confirmDeleteRoutine = async () => {
    if (!routineToDelete) return;
    try {
      await deleteRoutine(routineToDelete.id);
      setRoutineToDelete(null);
      setRoutineError('');
    } catch {
      setRoutineError('No se pudo eliminar la rutina. Si hay un entrenamiento activo, termínalo antes.');
      setRoutineToDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header del cliente */}
      <Card 
        className="border-l-4"
        style={{ borderLeftColor: 'var(--gym-primary, #3b82f6)' }}
      >
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
              <div 
                className="w-16 h-16 shrink-0 rounded-full flex items-center justify-center text-white font-bold text-2xl"
                style={{ backgroundColor: 'var(--gym-primary, #3b82f6)' }}
              >
                {client.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="break-words text-2xl font-bold text-slate-800">{client.name}</h2>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-500">
                  <span>{client.age} años</span>
                  <span>•</span>
                  <span>{formatWeight(client.currentWeight)}</span>
                  {client.initialWeight !== client.currentWeight && (
                    <>
                      <span>•</span>
                      <span className={
                        client.currentWeight < client.initialWeight 
                          ? 'text-green-500' 
                          : 'text-red-500'
                      }>
                        {client.currentWeight < client.initialWeight ? '↓' : '↑'} 
                        {Math.abs(client.currentWeight - client.initialWeight).toFixed(1)} kg
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="flex gap-2 self-end sm:self-auto">
              <Button variant="ghost" size="icon" className="size-11" aria-label="Editar cliente" title="Editar cliente" onClick={onEditClient}>
                <Edit className="w-5 h-5" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon"
                className="size-11 text-red-500"
                aria-label="Eliminar cliente"
                title="Eliminar cliente"
                onClick={() => setShowDeleteConfirm(true)}
              >
                <Trash2 className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Stats rápidas */}
          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-100">
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-800">{totalWorkouts}</p>
              <p className="text-sm text-slate-500">Entrenamientos</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-800">{routines.length}</p>
              <p className="text-sm text-slate-500">Rutinas</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-800">
                {lastWorkout ? formatRelativeDate(lastWorkout.date) : 'Nunca'}
              </p>
              <p className="text-sm text-slate-500">Última sesión</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Acciones rápidas */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Button 
          onClick={onStartWorkout}
          className="h-16 flex-col gap-1"
          style={{ backgroundColor: 'var(--gym-primary, #3b82f6)' }}
        >
          <Play className="w-5 h-5" />
          <span className="text-xs text-center">{hasDraft ? 'Continuar entrenamiento' : 'Entrenar'}</span>
        </Button>
        <Button 
          onClick={() => onCreateRoutine()}
          variant="outline"
          className="h-16 flex-col gap-1"
        >
          <Plus className="w-5 h-5" />
          <span className="text-xs">Rutina</span>
        </Button>
        <Button 
          onClick={onViewAnalytics}
          variant="outline"
          className="h-16 flex-col gap-1"
        >
          <BarChart3 className="w-5 h-5" />
          <span className="text-xs">Análisis</span>
        </Button>
        <Button 
          variant="outline"
          className="h-16 flex-col gap-1"
          onClick={onEditClient}
        >
          <Edit className="w-5 h-5" />
          <span className="text-xs">Editar</span>
        </Button>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="routines" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="routines">Rutinas</TabsTrigger>
          <TabsTrigger value="history">Historial</TabsTrigger>
        </TabsList>

        <TabsContent value="routines" className="mt-4">
          {!hasRoutines ? (
            <EmptyState
              title="Sin rutinas"
              description="Crea una rutina para este cliente"
              icon={<Dumbbell className="w-12 h-12 text-slate-300" />}
              action={
                <Button onClick={() => onCreateRoutine()}>
                  <Plus className="w-4 h-4 mr-2" />
                  Crear rutina
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {routines.map((routine) => (
                <Card key={routine.id} className="transition-shadow hover:shadow-md">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-slate-800">{routine.name}</h3>
                        <p className="text-sm text-slate-500">{routine.day}</p>
                        <p className="text-sm text-slate-500 mt-1">
                          {routine.exercises.length} ejercicios
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <Button type="button" variant="ghost" size="sm" disabled={activeDraftRoutineId === routine.id} onClick={() => onCreateRoutine(routine)} aria-label={`Editar ${routine.name}`}><Edit className="size-4" /><span className="sr-only sm:not-sr-only">Editar</span></Button>
                        <Button type="button" variant="ghost" size="icon" disabled={activeDraftRoutineId === routine.id} onClick={() => setRoutineToDelete(routine)} aria-label={`Eliminar ${routine.name}`}><Trash2 className="size-4 text-red-500" /></Button>
                      </div>
                    </div>
                    {activeDraftRoutineId === routine.id && <p className="mt-3 text-xs text-amber-700">Rutina bloqueada mientras hay un entrenamiento en curso.</p>}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          {!hasWorkouts ? (
            <EmptyState
              title="Sin entrenamientos"
              description="Aún no hay entrenamientos registrados"
              icon={<Calendar className="w-12 h-12 text-slate-300" />}
              action={
                <Button onClick={onStartWorkout}>
                  <Play className="w-4 h-4 mr-2" />
                  Iniciar entrenamiento
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {workouts.slice(0, 10).map((workout) => (
                <Card key={workout.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-slate-800">
                          {formatDate(workout.date)}
                        </p>
                        <p className="text-sm text-slate-500">
                          {workout.exercises.length} ejercicios completados
                        </p>
                      </div>
                      <div className="text-right text-sm text-slate-500">
                        {workout.exercises.reduce((sum, e) => sum + e.sets, 0)} series
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Alertas de progreso */}
      {analytics && analytics.stalledExercises.length > 0 && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5" />
              <div>
                <h4 className="font-medium text-amber-800">Ejercicios estancados</h4>
                <p className="text-sm text-amber-700 mt-1">
                  {analytics.stalledExercises.join(', ')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {routineError && <p role="alert" className="text-sm text-red-600">{routineError}</p>}

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="¿Eliminar cliente?"
        message={`Esta acción eliminará a ${client.name} y todos sus datos permanentemente.`}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
        confirmText="Eliminar"
        variant="danger"
      />
      <ConfirmDialog
        isOpen={!!routineToDelete}
        title="¿Eliminar rutina?"
        message={`Se eliminará “${routineToDelete?.name ?? ''}”. El historial de entrenamientos completados se conservará.`}
        onConfirm={() => void confirmDeleteRoutine()}
        onCancel={() => setRoutineToDelete(null)}
        confirmText="Eliminar rutina"
        variant="danger"
      />
    </div>
  );
}
