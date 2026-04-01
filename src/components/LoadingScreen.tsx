import { Dumbbell } from 'lucide-react';

export function LoadingScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="relative">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/25 animate-pulse">
          <Dumbbell className="w-10 h-10 text-white" />
        </div>
        <div className="absolute -inset-2 rounded-2xl border-2 border-blue-500/20 animate-ping" />
      </div>
      <p className="mt-6 text-slate-500 font-medium animate-pulse">Cargando...</p>
    </div>
  );
}
