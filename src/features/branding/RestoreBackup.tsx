import { useRef, useState } from 'react';
import { Upload, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { decodeBackup, type GymBackup } from '@/db/backup';
import { useAppStore } from '@/store';
import { downloadJSON } from '@/utils';

export function RestoreBackup() {
  const input = useRef<HTMLInputElement>(null);
  const importData = useAppStore(state => state.importData);
  const exportData = useAppStore(state => state.exportData);
  const [selection, setSelection] = useState<GymBackup>();
  const [currentDrafts, setCurrentDrafts] = useState(0);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');

  async function pickFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    setWorking(true);
    setError('');
    try {
      const imported = decodeBackup(JSON.parse(await file.text()));
      const current = await exportData();
      setCurrentDrafts(current.drafts.length);
      setSelection(imported);
    } catch (cause) {
      setError(cause instanceof SyntaxError ? 'El archivo no contiene JSON válido.' :
        cause instanceof Error ? cause.message : 'No se pudo leer el respaldo.');
    } finally {
      setWorking(false);
    }
  }

  async function saveCurrent() {
    setError('');
    try {
      downloadJSON(await exportData(), 'gyntrix-antes-de-restaurar.json');
    } catch {
      setError('No se pudo descargar la copia actual.');
    }
  }

  async function restore() {
    if (!selection || working) return;
    setWorking(true);
    setError('');
    try {
      await importData(selection);
      setSelection(undefined);
    } catch {
      setError('No se pudo restaurar el respaldo. Tus datos actuales siguen disponibles.');
    } finally {
      setWorking(false);
    }
  }

  return <>
    <Button variant="outline" className="min-h-11 flex-1" disabled={working} onClick={() => input.current?.click()}>
      <Upload aria-hidden="true" /> Restaurar respaldo
    </Button>
    <input ref={input} type="file" accept=".json,application/json" onChange={pickFile} hidden />
    {!selection && error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    <Dialog open={Boolean(selection)} onOpenChange={open => { if (!open && !working) setSelection(undefined); }}>
      <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Revisar respaldo</DialogTitle>
          <DialogDescription>Restaurar reemplaza los datos guardados en este dispositivo.</DialogDescription>
        </DialogHeader>
        {selection && <>
          <div className="space-y-2 rounded-xl border p-4 text-sm">
            <p className="font-semibold">{selection.gymConfig?.name ?? 'Gimnasio sin configurar'}</p>
            <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1">
              <dt>Clientes</dt><dd>{selection.clients.length}</dd>
              <dt>Rutinas</dt><dd>{selection.routines.length}</dd>
              <dt>Sesiones completadas</dt><dd>{selection.workouts.length}</dd>
              <dt>Entrenamientos en curso</dt><dd>{selection.drafts.length}</dd>
            </dl>
          </div>
          {selection.version === '1.0.0' && currentDrafts > 0 && (
            <p className="text-sm text-amber-800">Este respaldo antiguo no incluye entrenamientos en curso. Descarga una copia de los datos actuales para conservarlos.</p>
          )}
          <Button type="button" variant="outline" className="min-h-11" disabled={working} onClick={saveCurrent}>
            <Download aria-hidden="true" /> Descargar copia actual
          </Button>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        </>}
        <DialogFooter>
          <Button variant="outline" className="min-h-11" disabled={working} onClick={() => setSelection(undefined)}>Cancelar</Button>
          <Button className="min-h-11" disabled={working} onClick={restore}>{working ? 'Restaurando…' : 'Restaurar datos'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </>;
}
