// ============================================
// GYNTRIX - ANÁLITICAS GLOBALES
// © APV Labs - Propiedad intelectual de APV Labs
// ============================================

import { useState, useEffect } from 'react';
import { Users, Dumbbell, Calendar, TrendingUp, Award } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppStore } from '@/store';
import { EmptyState } from '@/components/EmptyState';

export function GlobalAnalytics() {
  const { clients, getClientAnalytics } = useAppStore();
  const [stats, setStats] = useState({
    totalClients: 0,
    totalWorkouts: 0,
    activeClients: 0,
    topClient: null as any,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      setIsLoading(true);
      
      let totalWorkouts = 0;
      let activeClients = 0;
      let topClient = null;
      let maxWorkouts = 0;

      for (const client of clients) {
        const analytics = await getClientAnalytics(client.id);
        totalWorkouts += analytics.totalWorkouts;
        
        if (analytics.totalWorkouts > 0) {
          activeClients++;
        }
        
        if (analytics.totalWorkouts > maxWorkouts) {
          maxWorkouts = analytics.totalWorkouts;
          topClient = {
            name: client.name,
            workouts: analytics.totalWorkouts,
          };
        }
      }

      setStats({
        totalClients: clients.length,
        totalWorkouts,
        activeClients,
        topClient,
      });
      setIsLoading(false);
    };

    loadStats();
  }, [clients, getClientAnalytics]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4].map(i => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-16 bg-slate-200 rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (clients.length === 0) {
    return (
      <EmptyState
        title="Sin datos"
        description="Agrega clientes para ver estadísticas"
        icon={<TrendingUp className="w-12 h-12 text-slate-300" />}
      />
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-800">Resumen del gimnasio</h2>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--gym-primary, #3b82f6)' }}
              >
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-3xl font-bold">{stats.totalClients}</p>
                <p className="text-sm text-slate-500">Clientes</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--gym-secondary, #10b981)' }}
              >
                <Dumbbell className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-3xl font-bold">{stats.totalWorkouts}</p>
                <p className="text-sm text-slate-500">Entrenamientos</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-3xl font-bold">{stats.activeClients}</p>
                <p className="text-sm text-slate-500">Clientes activos</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-purple-500 flex items-center justify-center">
                <Award className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-3xl font-bold">
                  {stats.totalClients > 0 
                    ? Math.round((stats.activeClients / stats.totalClients) * 100) 
                    : 0}%
                </p>
                <p className="text-sm text-slate-500">Tasa de actividad</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cliente destacado */}
      {stats.topClient && (
        <Card 
          className="border-l-4"
          style={{ borderLeftColor: 'var(--gym-primary, #3b82f6)' }}
        >
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Award className="w-5 h-5 text-amber-500" />
              Cliente más consistente
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-lg">{stats.topClient.name}</p>
                <p className="text-sm text-slate-500">Mayor número de entrenamientos</p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold" style={{ color: 'var(--gym-primary, #3b82f6)' }}>
                  {stats.topClient.workouts}
                </p>
                <p className="text-sm text-slate-500">sesiones</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Distribución de clientes */}
      <Card>
        <CardHeader>
          <CardTitle>Distribución de clientes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-600">Clientes activos</span>
                <span className="font-medium">{stats.activeClients} / {stats.totalClients}</span>
              </div>
              <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all"
                  style={{ 
                    backgroundColor: 'var(--gym-primary, #3b82f6)',
                    width: `${stats.totalClients > 0 ? (stats.activeClients / stats.totalClients) * 100 : 0}%`
                  }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-600">Clientes sin actividad</span>
                <span className="font-medium">{stats.totalClients - stats.activeClients} / {stats.totalClients}</span>
              </div>
              <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all bg-slate-400"
                  style={{ 
                    width: `${stats.totalClients > 0 ? ((stats.totalClients - stats.activeClients) / stats.totalClients) * 100 : 0}%`
                  }}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
