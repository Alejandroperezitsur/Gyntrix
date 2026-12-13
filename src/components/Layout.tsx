import { demoMode } from '@/demoMode';
import { db } from '@/db';
import type { ReactNode } from 'react';
import { Header } from './Header';
import { BottomNav } from './BottomNav';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      {demoMode && <aside className="flex flex-wrap items-center justify-center gap-x-5 bg-cyan-950 px-4 py-1 text-sm text-white">
        <strong>Gimnasio de muestra</strong>
        <button className="min-h-11 underline" onClick={async () => {
          if (window.confirm('¿Reiniciar solo el gimnasio de muestra?')) {
            await db.resetAllData();
            location.reload();
          }
        }}>Reiniciar muestra</button>
        <a className="inline-flex min-h-11 items-center underline" href="./">Salir de la muestra</a>
      </aside>}
      <main className="container mx-auto px-4 py-6 pb-24 sm:pb-6">
        {children}
      </main>
      <BottomNav />
      <footer className="border-t border-slate-200 bg-white px-4 py-3 text-center text-xs text-slate-500">
        Desarrollado por Alejandro Pérez Vázquez
      </footer>
    </div>
  );
}
