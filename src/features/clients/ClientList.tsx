// ============================================
// GYNTRIX - LISTA DE CLIENTES
// © APV Labs - Propiedad intelectual de APV Labs
// ============================================

import { useState, useEffect } from 'react';
import { Plus, Search, User, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useAppStore } from '@/store';
import { EmptyState } from '@/components/EmptyState';
import { formatRelativeDate } from '@/utils';

interface ClientListProps {
  onCreateClient: () => void;
  onSelectClient: (clientId: string) => void;
}

export function ClientList({ onCreateClient, onSelectClient }: ClientListProps) {
  const { clients, loadClients, isLoading } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadClients();
  }, [loadClients]);

  const filteredClients = clients.filter(client =>
    client.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4">
              <div className="h-12 bg-slate-200 rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (clients.length === 0) {
    return (
      <EmptyState
        title="No hay clientes registrados"
        description="Comienza agregando tu primer cliente para gestionar sus rutinas y entrenamientos."
        icon={<User className="w-12 h-12 text-slate-300" />}
        action={
          <Button onClick={onCreateClient} size="lg" className="h-14 px-6 text-lg">
            <Plus className="w-5 h-5 mr-2" />
            Agregar cliente
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Barra de búsqueda y botón */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <Input
            placeholder="Buscar cliente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 h-12"
          />
        </div>
        <Button 
          onClick={onCreateClient} 
          className="h-12 px-4"
          style={{ backgroundColor: 'var(--gym-primary, #3b82f6)' }}
        >
          <Plus className="w-5 h-5 sm:mr-2" />
          <span className="hidden sm:inline">Nuevo</span>
        </Button>
      </div>

      {/* Contador */}
      <p className="text-sm text-slate-500">
        {filteredClients.length} {filteredClients.length === 1 ? 'cliente' : 'clientes'}
      </p>

      {/* Lista de clientes */}
      <div className="space-y-3">
        {filteredClients.map((client) => (
          <Card
            key={client.id}
            className="cursor-pointer hover:shadow-md transition-shadow border-l-4"
            style={{ borderLeftColor: 'var(--gym-primary, #3b82f6)' }}
            onClick={() => onSelectClient(client.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
                    style={{ backgroundColor: 'var(--gym-primary, #3b82f6)' }}
                  >
                    {client.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800">{client.name}</h3>
                    <div className="flex items-center gap-3 text-sm text-slate-500">
                      <span>{client.age} años</span>
                      <span>•</span>
                      <span>{client.currentWeight} kg</span>
                    </div>
                  </div>
                </div>
                <div className="text-right text-sm text-slate-400">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>{formatRelativeDate(client.createdAt)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredClients.length === 0 && searchTerm && (
        <div className="text-center py-8">
          <p className="text-slate-500">No se encontraron clientes</p>
        </div>
      )}
    </div>
  );
}
