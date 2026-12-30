import { Dumbbell, Settings, Users, BarChart3, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/store';
import { useDynamicTheme } from '@/hooks';

export function Header() {
  const { currentView, setView, selectedClientId, gymConfig } = useAppStore();
  const { gymName, logo } = useDynamicTheme();

  const showBackButton = currentView === 'client-detail' || 
                         currentView === 'routines' || 
                         currentView === 'workout' || 
                         currentView === 'analytics';

  const handleBack = () => {
    if (currentView === 'client-detail') {
      setView('clients');
    } else if (selectedClientId) {
      setView('client-detail');
    } else {
      setView('clients');
    }
  };

  return (
    <header 
      className="sticky top-0 z-40 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60"
      style={{ borderColor: 'var(--gym-primary, #3b82f6)' }}
    >
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo y nombre */}
        <div className="flex items-center gap-3">
          {showBackButton && (
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleBack}
              aria-label="Volver"
              className="mr-1"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
          )}
          
          <div 
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: 'var(--gym-primary, #3b82f6)' }}
          >
            {logo ? (
              <img 
                src={logo} 
                alt={gymName} 
                className="w-8 h-8 object-contain rounded"
              />
            ) : (
              <Dumbbell className="w-5 h-5 text-white" />
            )}
          </div>
          
          <div className="hidden sm:block">
            <h1 className="font-bold text-lg text-slate-800 leading-tight">
              {gymName}
            </h1>
            <p className="text-xs text-slate-500">Gyntrix - Tu Gestor de Gimnasio</p>
          </div>
        </div>

        {/* Navegación */}
        {gymConfig && (
          <nav className="flex items-center gap-1">
            <Button
              variant={currentView === 'clients' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setView('clients')}
              className={currentView === 'clients' ? 'text-white' : ''}
              style={currentView === 'clients' ? { backgroundColor: 'var(--gym-primary, #3b82f6)' } : {}}
            >
              <Users className="w-4 h-4 sm:mr-2" />
              <span className="sr-only sm:not-sr-only">Clientes</span>
            </Button>
            
            <Button
              variant={currentView === 'analytics' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setView('analytics')}
              className={currentView === 'analytics' ? 'text-white' : ''}
              style={currentView === 'analytics' ? { backgroundColor: 'var(--gym-primary, #3b82f6)' } : {}}
            >
              <BarChart3 className="w-4 h-4 sm:mr-2" />
              <span className="sr-only sm:not-sr-only">Análisis</span>
            </Button>
            
            <Button
              variant={currentView === 'settings' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setView('settings')}
              className={currentView === 'settings' ? 'text-white' : ''}
              style={currentView === 'settings' ? { backgroundColor: 'var(--gym-primary, #3b82f6)' } : {}}
            >
              <Settings className="w-4 h-4 sm:mr-2" />
              <span className="sr-only sm:not-sr-only">Ajustes</span>
            </Button>
          </nav>
        )}
      </div>
    </header>
  );
}
