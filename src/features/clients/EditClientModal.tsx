import { useState } from 'react';
import { Calendar, User, Weight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAppStore } from '@/store';
import { useSelectedClient } from '@/hooks';
import type { Client } from '@/types';
import { validateFields, validators } from '@/utils';

interface EditClientModalProps { isOpen: boolean; onClose: () => void }

export function EditClientModal({ isOpen, onClose }: EditClientModalProps) {
  const { client } = useSelectedClient();
  if (!isOpen || !client) return null;
  return <EditClientForm key={`${client.id}-${client.name}-${client.age}-${client.currentWeight}`} client={client} onClose={onClose} />;
}

function EditClientForm({ client, onClose }: { client: Client; onClose: () => void }) {
  const { updateClient, isLoading } = useAppStore();
  const [name, setName] = useState(client.name);
  const [age, setAge] = useState(String(client.age));
  const [weight, setWeight] = useState(String(client.currentWeight));
  const [error, setError] = useState('');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const validation = validateFields({ name: name.trim(), age: Number(age), weight: Number(weight) }, {
      name: [validators.required, validators.minLength(2)], age: [validators.required, validators.validAge],
      weight: [validators.required, validators.validWeight],
    });
    if (validation.length) { setError(validation[0].message); return; }
    try {
      await updateClient({ ...client, name: name.trim(), age: Number(age), currentWeight: Number(weight) });
      onClose();
    } catch { setError('No se pudieron guardar los cambios. Intenta de nuevo.'); }
  };

  return <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
    <DialogContent className="sm:max-w-md">
      <form onSubmit={submit}>
        <DialogHeader><DialogTitle>Editar cliente</DialogTitle><DialogDescription>Actualiza sus datos. El peso inicial y el historial de entrenamientos se conservarán.</DialogDescription></DialogHeader>
        <div className="space-y-4 py-5">
          <div className="space-y-2"><Label htmlFor="edit-client-name">Nombre</Label><div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" /><Input id="edit-client-name" className="pl-10" value={name} onChange={event => setName(event.target.value)} required minLength={2} /></div></div>
          <div className="space-y-2"><Label htmlFor="edit-client-age">Edad</Label><div className="relative"><Calendar className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" /><Input id="edit-client-age" type="number" className="pl-10" value={age} onChange={event => setAge(event.target.value)} min="10" max="120" required /></div></div>
          <div className="space-y-2"><Label htmlFor="edit-client-weight">Peso actual (kg)</Label><div className="relative"><Weight className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" /><Input id="edit-client-weight" type="number" step="0.1" className="pl-10" value={weight} onChange={event => setWeight(event.target.value)} min="20" max="500" required /></div><p className="text-xs text-slate-500">Peso inicial: {client?.initialWeight ?? '—'} kg</p></div>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        </div>
        <DialogFooter><Button type="button" variant="outline" onClick={onClose}>Cancelar</Button><Button type="submit" disabled={isLoading}>{isLoading ? 'Guardando…' : 'Guardar cambios'}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}
