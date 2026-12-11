// ============================================
// GYNTRIX - DETALLE DE CLIENTE
// © APV Labs - Propiedad intelectual de APV Labs
// ============================================

import { liveQuery } from 'dexie';
import { db } from '@/db';
import { useState, useEffect } from 'react';
import { 
  Dumbbell, 
  Calendar, 
  AlertTriangle,
  ChevronRight,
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

interface ClientDetailProps {
  onBack: () => void;
  onCreateRoutine: () => void;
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
  const [hasDraft, setHasDraft] = useState(false);
  useEffect(() => {
    const subscription = liveQuery(() => clientId ? db.drafts.get(clientId) : undefined)
      .subscribe({ next: draft => setHasDraft(!!draft), error: () => setHasDraft(false) });
    return () => subscription.unsubscribe();
  }, [clientId]);
  const [analytics, setAnalytics] = useState<any>(null);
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

  return (
    <div className="space-y-6">
      {/* Header del cliente */}
      <Card 
        className="border-l-4"
        style={{ borderLeftColor: 'var(--gym-primary, #3b82f6)' }}
      >
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div 
                className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-2xl"
                style={{ backgroundColor: 'var(--gym-primary, #3b82f6)' }}
              >
                {client.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-800">{client.name}</h2>
                <div className="flex items-center gap-4 text-slate-500 mt-1">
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
            <div className="flex gap-2">
              <Button variant="ghost" size="icon" onClick={onEditClient}>
                <Edit className="w-5 h-5" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                className="text-red-500"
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
          onClick={onCreateRoutine}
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
                <Button onClick={onCreateRoutine}>
                  <Plus className="w-4 h-4 mr-2" />
                  Crear rutina
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {routines.map((routine) => (
                <Card key={routine.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-slate-800">{routine.name}</h3>
                        <p className="text-sm text-slate-500">{routine.day}</p>
                        <p className="text-sm text-slate-400 mt-1">
                          {routine.exercises.length} ejercicios
                        </p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400" />
                    </div>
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
                      <div className="text-right text-sm text-slate-400">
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
      {analytics?.stalledExercises?.length > 0 && (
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

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="¿Eliminar cliente?"
        message={`Esta acción eliminará a ${client.name} y todos sus datos permanentemente.`}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
        confirmText="Eliminar"
        variant="danger"
      />
    </div>
  );
}
