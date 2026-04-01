// ============================================
// GYNTRIX - PANEL DE AJUSTES
// © APV Labs - Propiedad intelectual de APV Labs
// ============================================

import { useState, useRef } from 'react';
import { Upload, Download, Trash2, AlertTriangle, Check, FileJson, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppStore } from '@/store';
import { fileToBase64, validateImage, downloadJSON, readJSONFile } from '@/utils';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ErrorMessage } from '@/components/ErrorMessage';

export function SettingsPanel() {
  const { 
    gymConfig, 
    saveConfig, 
    exportData, 
    importData, 
    resetAll,
    isLoading,
    error,
    clearError 
  } = useAppStore();
  
  const [name, setName] = useState(gymConfig?.name || '');
  const [logo, setLogo] = useState<string | null>(gymConfig?.logo || null);
  const [primaryColor, setPrimaryColor] = useState(gymConfig?.primaryColor || '#3b82f6');
  const [secondaryColor, setSecondaryColor] = useState(gymConfig?.secondaryColor || '#10b981');
  const [localError, setLocalError] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showImportConfirm, setShowImportConfirm] = useState(false);
  const [importDataPending, setImportDataPending] = useState<any>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateImage(file);
    if (validationError) {
      setLocalError(validationError);
      return;
    }

    try {
      const base64 = await fileToBase64(file);
      setLogo(base64);
      setLocalError(null);
    } catch {
      setLocalError('Error al cargar la imagen');
    }
  };

  const handleSaveBranding = async () => {
    if (!name.trim()) {
      setLocalError('El nombre es obligatorio');
      return;
    }

    try {
      await saveConfig({
        name: name.trim(),
        logo,
        primaryColor,
        secondaryColor,
      });
      setSuccessMessage('Configuración guardada');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setLocalError('Error al guardar');
    }
  };

  const handleExport = async () => {
    try {
      const data = await exportData();
      const filename = `gym-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
      downloadJSON(data, filename);
      setSuccessMessage('Datos exportados');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setLocalError('Error al exportar');
    }
  };

  const handleImportClick = () => {
    importInputRef.current?.click();
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await readJSONFile(file);
      setImportDataPending(data);
      setShowImportConfirm(true);
    } catch (err) {
      setLocalError('Archivo inválido');
    }
  };

  const confirmImport = async () => {
    if (!importDataPending) return;

    try {
      await importData(importDataPending);
      setShowImportConfirm(false);
      setImportDataPending(null);
      setSuccessMessage('Datos importados correctamente');
      setTimeout(() => setSuccessMessage(null), 3000);
      // Recargar la página para aplicar cambios
      window.location.reload();
    } catch (err) {
      setLocalError('Error al importar datos');
    }
  };

  const handleReset = async () => {
    try {
      await resetAll();
      setShowResetConfirm(false);
      window.location.reload();
    } catch (err) {
      setLocalError('Error al resetear');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {(error || localError) && (
        <ErrorMessage 
          message={error || localError || ''} 
          onClose={() => {
            clearError();
            setLocalError(null);
          }}
        />
      )}

      {successMessage && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3 animate-in fade-in">
          <Check className="w-5 h-5 text-green-500" />
          <p className="text-green-700 font-medium">{successMessage}</p>
        </div>
      )}

      {/* Branding */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5" />
            Personalización
          </CardTitle>
          <CardDescription>
            Personaliza la apariencia de tu gimnasio
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Nombre */}
          <div className="space-y-2">
            <Label>Nombre del gimnasio</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nombre del gimnasio"
            />
          </div>

          {/* Logo */}
          <div className="space-y-2">
            <Label>Logo</Label>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl border-2 border-dashed border-slate-300 flex items-center justify-center bg-slate-50 overflow-hidden">
                {logo ? (
                  <img src={logo} alt="Logo" className="w-full h-full object-contain p-2" />
                ) : (
                  <span className="text-slate-400 text-xs">Sin logo</span>
                )}
              </div>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {logo ? 'Cambiar' : 'Subir'}
                </Button>
                {logo && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setLogo(null)}
                    className="ml-2 text-red-500"
                  >
                    Eliminar
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Colores */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Color principal</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-10 h-10 rounded cursor-pointer"
                />
                <Input value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="font-mono text-sm" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Color secundario</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={secondaryColor}
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  className="w-10 h-10 rounded cursor-pointer"
                />
                <Input value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="font-mono text-sm" />
              </div>
            </div>
          </div>

          {/* Preview */}
          <div 
            className="p-4 rounded-xl text-white text-center"
            style={{ 
              background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` 
            }}
          >
            <p className="font-bold">{name || 'Tu Gimnasio'}</p>
          </div>

          <Button 
            onClick={handleSaveBranding}
            disabled={isLoading}
            className="w-full"
            style={{ backgroundColor: primaryColor }}
          >
            Guardar cambios
          </Button>
        </CardContent>
      </Card>

      {/* Backup */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileJson className="w-5 h-5" />
            Backup de datos
          </CardTitle>
          <CardDescription>
            Exporta o importa todos tus datos
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3">
            <Button onClick={handleExport} variant="outline" className="flex-1">
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </Button>
            <Button onClick={handleImportClick} variant="outline" className="flex-1">
              <Upload className="w-4 h-4 mr-2" />
              Importar
            </Button>
          </div>
          <input
            ref={importInputRef}
            type="file"
            accept=".json"
            onChange={handleImportFile}
            className="hidden"
          />
        </CardContent>
      </Card>

      {/* Zona peligrosa */}
      <Card className="border-red-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="w-5 h-5" />
            Zona peligrosa
          </CardTitle>
          <CardDescription>
            Acciones que no se pueden deshacer
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            variant="outline" 
            className="w-full border-red-300 text-red-600 hover:bg-red-50"
            onClick={() => setShowResetConfirm(true)}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Eliminar todos los datos
          </Button>
        </CardContent>
      </Card>

      {/* Diálogos de confirmación */}
      <ConfirmDialog
        isOpen={showResetConfirm}
        title="¿Eliminar todos los datos?"
        message="Esta acción eliminará permanentemente todos los clientes, rutinas y entrenamientos. No se puede deshacer."
        onConfirm={handleReset}
        onCancel={() => setShowResetConfirm(false)}
        confirmText="Eliminar todo"
        variant="danger"
      />

      <ConfirmDialog
        isOpen={showImportConfirm}
        title="¿Importar datos?"
        message="Esto reemplazará todos los datos actuales. ¿Estás seguro?"
        onConfirm={confirmImport}
        onCancel={() => {
          setShowImportConfirm(false);
          setImportDataPending(null);
        }}
        confirmText="Importar"
        variant="warning"
      />
    </div>
  );
}
