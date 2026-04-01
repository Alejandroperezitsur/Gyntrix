import { Users, BarChart3, Settings, Dumbbell } from 'lucide-react';
import { useAppStore } from '@/store';

export function BottomNav() {
  const { currentView, setView, gymConfig } = useAppStore();

  if (!gymConfig) return null;

  const navItems = [
    { id: 'clients', label: 'Clientes', icon: Users },
    { id: 'workout', label: 'Entrenar', icon: Dumbbell },
    { id: 'analytics', label: 'Análisis', icon: BarChart3 },
    { id: 'settings', label: 'Ajustes', icon: Settings },
  ] as const;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 sm:hidden">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id as any)}
              className={`
                flex flex-col items-center justify-center flex-1 h-full
                transition-colors duration-200
                ${isActive ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'}
              `}
              style={isActive ? { color: 'var(--gym-primary, #3b82f6)' } : {}}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'scale-110' : ''} transition-transform`} />
              <span className="text-xs mt-1 font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
