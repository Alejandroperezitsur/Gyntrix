// ============================================
// GYNTRIX - APP PRINCIPAL
// © APV Labs - Propiedad intelectual de APV Labs
// ============================================

import { prepareGym } from './demo';
import { useEffect, useState } from 'react';
import { useAppStore } from '@/store';
import { useDynamicTheme } from '@/hooks';
import { Layout } from '@/components/Layout';
import { LoadingScreen } from '@/components/LoadingScreen';
import { Notification } from '@/components/Notification';
import { useNotification } from '@/hooks';

// Features
import { SetupWizard } from '@/features/branding/SetupWizard';
import { SettingsPanel } from '@/features/branding/SettingsPanel';
import { ClientList } from '@/features/clients/ClientList';
import { CreateClientModal } from '@/features/clients/CreateClientModal';
import { ClientDetail } from '@/features/clients/ClientDetail';
import { CreateRoutineModal } from '@/features/workouts/CreateRoutineModal';
import { WorkoutSession } from '@/features/workouts/WorkoutSession';
import { ClientAnalytics } from '@/features/analytics/ClientAnalytics';
import { GlobalAnalytics } from '@/features/analytics/GlobalAnalytics';

function App() {
  const { 
    currentView, 
    setView, 
    selectClient, 
    selectedClientId,
    gymConfig,
    loadConfig,
    error 
  } = useAppStore();
  
  const { notification, show, hide } = useNotification();
  const [isCreateClientOpen, setIsCreateClientOpen] = useState(false);
  const [isCreateRoutineOpen, setIsCreateRoutineOpen] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  const [initError, setInitError] = useState(false);
  const [initAttempt, setInitAttempt] = useState(0);

  // Cargar configuración al iniciar
  useEffect(() => {
    const init = async () => {
      await prepareGym();
      await loadConfig();
      if (useAppStore.getState().error) throw new Error('No se pudo abrir el gimnasio.');
      setIsInitialLoading(false);
    };
    void init().catch(() => setInitError(true));
  }, [initAttempt, loadConfig]);

  // Aplicar tema dinámico
  useDynamicTheme();

  // Mostrar errores como notificaciones
  useEffect(() => {
    if (error) {
      show(error, 'error');
    }
  }, [error, show]);

  if (initError) return (
    <main className="mx-auto max-w-sm space-y-4 p-6">
      <p role="alert">No se pudo abrir el gimnasio.</p>
      <button type="button" className="min-h-11 rounded-lg border px-4" onClick={() => {
        setInitError(false);
        setInitAttempt(value => value + 1);
      }}>Reintentar</button>
    </main>
  );

  if (isInitialLoading) {
    return <LoadingScreen />;
  }

  // Si no hay configuración, mostrar wizard de setup
  if (!gymConfig) {
    return <SetupWizard />;
  }

  // Renderizar vista actual
  const renderContent = () => {
    switch (currentView) {
      case 'clients':
        return (
          <ClientList
            onCreateClient={() => setIsCreateClientOpen(true)}
            onSelectClient={(clientId) => {
              selectClient(clientId);
              setView('client-detail');
            }}
          />
        );

      case 'client-detail':
        return (
          <ClientDetail
            onBack={() => {
              selectClient(null);
              setView('clients');
            }}
            onCreateRoutine={() => setIsCreateRoutineOpen(true)}
            onStartWorkout={() => setView('workout')}
            onViewAnalytics={() => setView('analytics')}
            onEditClient={() => show('Función en desarrollo', 'info')}
          />
        );

      case 'workout':
        return (
          <WorkoutSession
            onComplete={() => {
              show('Entrenamiento guardado', 'success');
              setView('client-detail');
            }}
            onCancel={() => setView('client-detail')}
          />
        );

      case 'analytics':
        return selectedClientId ? (
          <ClientAnalytics />
        ) : (
          <GlobalAnalytics />
        );

      case 'settings':
        return <SettingsPanel />;

      default:
        return (
          <ClientList
            onCreateClient={() => setIsCreateClientOpen(true)}
            onSelectClient={(clientId) => {
              selectClient(clientId);
              setView('client-detail');
            }}
          />
        );
    }
  };

  return (
    <>
      <Layout>
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
          {renderContent()}
        </div>
      </Layout>

      {/* Modales */}
      <CreateClientModal
        isOpen={isCreateClientOpen}
        onClose={() => setIsCreateClientOpen(false)}
      />

      <CreateRoutineModal
        isOpen={isCreateRoutineOpen}
        onClose={() => setIsCreateRoutineOpen(false)}
      />

      {/* Notificaciones */}
      <Notification
        message={notification.message}
        type={notification.type}
        visible={notification.visible}
        onClose={hide}
      />
    </>
  );
}

export default App;
