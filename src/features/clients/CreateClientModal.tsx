// ============================================
// GYNTRIX - CREAR CLIENTE
// © APV Labs - Propiedad intelectual de APV Labs
// ============================================

import { useState } from 'react';
import { User, Weight, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAppStore } from '@/store';
import { validateFields, validators } from '@/utils';

interface CreateClientModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateClientModal({ isOpen, onClose }: CreateClientModalProps) {
  const { createClient, isLoading } = useAppStore();
  
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const validationErrors = validateFields(
      { name: name.trim(), age: Number(age), weight: Number(weight) },
      {
        name: [validators.required, validators.minLength(2)],
        age: [validators.required, validators.validAge],
        weight: [validators.required, validators.validWeight],
      }
    );

    if (validationErrors.length > 0) {
      const errorMap: Record<string, string> = {};
      validationErrors.forEach(err => {
        errorMap[err.field] = err.message;
      });
      setErrors(errorMap);
      return;
    }

    try {
      await createClient({
        name: name.trim(),
        age: Number(age),
        initialWeight: Number(weight),
        currentWeight: Number(weight),
      });
      
      // Reset form
      setName('');
      setAge('');
      setWeight('');
      onClose();
    } catch (err) {
      setErrors({ submit: 'Error al crear el cliente' });
    }
  };

  const handleClose = () => {
    setName('');
    setAge('');
    setWeight('');
    setErrors({});
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Nuevo cliente
            </DialogTitle>
            <DialogDescription>
              Ingresa los datos del cliente
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Nombre */}
            <div className="space-y-2">
              <Label htmlFor="name">
                Nombre completo <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  id="name"
                  placeholder="Ej: Juan Pérez"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`pl-10 ${errors.name ? 'border-red-500' : ''}`}
                  autoFocus
                />
              </div>
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name}</p>
              )}
            </div>

            {/* Edad */}
            <div className="space-y-2">
              <Label htmlFor="age">
                Edad <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  id="age"
                  type="number"
                  placeholder="Ej: 25"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className={`pl-10 ${errors.age ? 'border-red-500' : ''}`}
                  min="10"
                  max="120"
                />
              </div>
              {errors.age && (
                <p className="text-sm text-red-500">{errors.age}</p>
              )}
            </div>

            {/* Peso */}
            <div className="space-y-2">
              <Label htmlFor="weight">
                Peso inicial (kg) <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Weight className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  id="weight"
                  type="number"
                  step="0.1"
                  placeholder="Ej: 75.5"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className={`pl-10 ${errors.weight ? 'border-red-500' : ''}`}
                  min="20"
                  max="500"
                />
              </div>
              {errors.weight && (
                <p className="text-sm text-red-500">{errors.weight}</p>
              )}
            </div>

            {errors.submit && (
              <p className="text-sm text-red-500 text-center">{errors.submit}</p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
            <Button 
              type="submit" 
              disabled={isLoading}
              style={{ backgroundColor: 'var(--gym-primary, #3b82f6)' }}
            >
              {isLoading ? 'Guardando...' : 'Guardar cliente'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
