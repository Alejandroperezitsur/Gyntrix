// ============================================
// GYNTRIX - CONFIGURACIÓN INICIAL
// © APV Labs - Propiedad intelectual de APV Labs
// ============================================

import { RestoreBackup } from './RestoreBackup';
import { useState, useRef } from 'react';
import { Dumbbell, Upload, Check, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppStore } from '@/store';
import { fileToBase64, validateImage, PRESET_COLORS } from '@/utils';
import { ErrorMessage } from '@/components/ErrorMessage';

export function SetupWizard() {
  const { saveConfig, isLoading, error, clearError } = useAppStore();
  
  const [name, setName] = useState('');
  const [logo, setLogo] = useState<string | null>(null);
  const [primaryColor, setPrimaryColor] = useState('#3b82f6');
  const [secondaryColor, setSecondaryColor] = useState('#10b981');
  const [step, setStep] = useState(1);
  const [localError, setLocalError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleSubmit = async () => {
    if (!name.trim()) {
      setLocalError('El nombre del gimnasio es obligatorio');
      return;
    }

    try {
      await saveConfig({
        name: name.trim(),
        logo,
        primaryColor,
        secondaryColor,
      });
    } catch (err) {
      setLocalError('Error al guardar la configuración');
    }
  };

  const canProceed = name.trim().length > 0;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <Card className="w-full max-w-lg shadow-xl">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mb-4 shadow-lg shadow-blue-500/25">
            <Dumbbell className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl">Bienvenido a Gyntrix</CardTitle>
          <CardDescription>
            Configura tu gimnasio para comenzar
          </CardDescription>
          <a className="inline-flex min-h-11 items-center justify-center rounded-lg bg-cyan-800 px-4 font-semibold text-white" href="?demo=1">Explorar gimnasio de muestra</a>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Indicador de pasos */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step >= 1 ? 'bg-blue-500 text-white' : 'bg-slate-200 text-slate-500'
            }`}>
              1
            </div>
            <div className={`w-12 h-1 rounded ${step >= 2 ? 'bg-blue-500' : 'bg-slate-200'}`} />
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step >= 2 ? 'bg-blue-500 text-white' : 'bg-slate-200 text-slate-500'
            }`}>
              2
            </div>
          </div>

          {(error || localError) && (
            <ErrorMessage 
              message={error || localError || ''} 
              onClose={() => {
                clearError();
                setLocalError(null);
              }}
            />
          )}

          {step === 1 ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
              {/* Nombre del gimnasio */}
              <div className="space-y-2">
                <Label htmlFor="gym-name" className="text-base">
                  Nombre del gimnasio <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="gym-name"
                  placeholder="Ej: Iron Gym"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="text-lg h-12"
                  autoFocus
                />
              </div>

              {/* Logo */}
              <div className="space-y-2">
                <Label className="text-base">Logo (opcional)</Label>
                <div className="flex items-center gap-4">
                  <div 
                    className="w-20 h-20 rounded-xl border-2 border-dashed border-slate-300 flex items-center justify-center bg-slate-50 overflow-hidden"
                  >
                    {logo ? (
                      <img src={logo} alt="Logo" className="w-full h-full object-contain p-2" />
                    ) : (
                      <Dumbbell className="w-8 h-8 text-slate-300" />
                    )}
                  </div>
                  <div className="flex-1">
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
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full min-h-11"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      {logo ? 'Cambiar logo' : 'Subir logo'}
                    </Button>
                    <p className="text-xs text-slate-500 mt-1">
                      JPG, PNG o WebP. Máx 2MB
                    </p>
                  </div>
                </div>
              </div>

              <Button 
                className="w-full h-12 text-lg"
                disabled={!canProceed}
                onClick={() => setStep(2)}
              >
                Continuar
              </Button>
            </div>
          ) : (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
              {/* Color primario */}
              <div className="space-y-3">
                <Label className="text-base flex items-center gap-2">
                  <Palette className="w-4 h-4" />
                  Color principal
                </Label>
                <div className="flex flex-wrap gap-2">
                  {PRESET_COLORS.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => setPrimaryColor(color.value)}
                      className={`
                        w-10 h-10 rounded-lg transition-all
                        ${primaryColor === color.value 
                          ? 'ring-2 ring-offset-2 ring-slate-400 scale-110' 
                          : 'hover:scale-105'
                        }
                      `}
                      style={{ backgroundColor: color.value }}
                      title={color.name}
                    >
                      {primaryColor === color.value && (
                        <Check className="w-5 h-5 text-white mx-auto" />
                      )}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-10 h-10 rounded cursor-pointer"
                  />
                  <Input 
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="flex-1 font-mono"
                  />
                </div>
              </div>

              {/* Color secundario */}
              <div className="space-y-3">
                <Label className="text-base flex items-center gap-2">
                  <Palette className="w-4 h-4" />
                  Color secundario
                </Label>
                <div className="flex flex-wrap gap-2">
                  {PRESET_COLORS.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => setSecondaryColor(color.value)}
                      className={`
                        w-10 h-10 rounded-lg transition-all
                        ${secondaryColor === color.value 
                          ? 'ring-2 ring-offset-2 ring-slate-400 scale-110' 
                          : 'hover:scale-105'
                        }
                      `}
                      style={{ backgroundColor: color.value }}
                      title={color.name}
                    >
                      {secondaryColor === color.value && (
                        <Check className="w-5 h-5 text-white mx-auto" />
                      )}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="w-10 h-10 rounded cursor-pointer"
                  />
                  <Input 
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="flex-1 font-mono"
                  />
                </div>
              </div>

              {/* Preview */}
              <div 
                className="p-4 rounded-xl text-white text-center"
                style={{ 
                  background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` 
                }}
              >
                <p className="font-bold text-lg">{name || 'Tu Gimnasio'}</p>
                <p className="text-sm opacity-80">Vista previa del tema</p>
              </div>

              <div className="flex gap-3">
                <Button 
                  variant="outline"
                  className="flex-1 h-12"
                  onClick={() => setStep(1)}
                >
                  Atrás
                </Button>
                <Button 
                  className="flex-1 h-12 text-lg"
                  onClick={handleSubmit}
                  disabled={isLoading}
                  style={{ backgroundColor: primaryColor }}
                >
                  {isLoading ? 'Guardando...' : 'Comenzar'}
                </Button>
              </div>
            </div>
          )}
          {step === 1 && <div className="mt-4 flex flex-col gap-2"><RestoreBackup /></div>}
        </CardContent>
      </Card>
    </div>
  );
}
