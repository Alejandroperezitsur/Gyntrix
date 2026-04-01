// ============================================
// GYNTRIX - UTILIDADES
// © APV Labs - Propiedad intelectual de APV Labs
// ============================================

import type { ValidationError } from '@/types';

// ============================================
// VALIDACIONES
// ============================================
export const validators = {
  required: (value: any): string | null => {
    if (value === null || value === undefined || value === '') {
      return 'Este campo es obligatorio';
    }
    return null;
  },

  minLength: (min: number) => (value: string): string | null => {
    if (!value || value.length < min) {
      return `Mínimo ${min} caracteres`;
    }
    return null;
  },

  maxLength: (max: number) => (value: string): string | null => {
    if (value && value.length > max) {
      return `Máximo ${max} caracteres`;
    }
    return null;
  },

  positiveNumber: (value: number): string | null => {
    if (value === null || value === undefined || isNaN(value)) {
      return 'Debe ser un número válido';
    }
    if (value <= 0) {
      return 'Debe ser mayor que 0';
    }
    return null;
  },

  nonNegativeNumber: (value: number): string | null => {
    if (value === null || value === undefined || isNaN(value)) {
      return 'Debe ser un número válido';
    }
    if (value < 0) {
      return 'No puede ser negativo';
    }
    return null;
  },

  validAge: (value: number): string | null => {
    if (value === null || value === undefined || isNaN(value)) {
      return 'Edad inválida';
    }
    if (value < 10 || value > 120) {
      return 'Edad debe estar entre 10 y 120 años';
    }
    return null;
  },

  validWeight: (value: number): string | null => {
    if (value === null || value === undefined || isNaN(value)) {
      return 'Peso inválido';
    }
    if (value < 20 || value > 500) {
      return 'Peso debe estar entre 20 y 500 kg';
    }
    return null;
  },

  validReps: (value: number): string | null => {
    if (value === null || value === undefined || isNaN(value)) {
      return 'Repeticiones inválidas';
    }
    if (value < 1 || value > 100) {
      return 'Reps deben estar entre 1 y 100';
    }
    return null;
  },

  validSets: (value: number): string | null => {
    if (value === null || value === undefined || isNaN(value)) {
      return 'Series inválidas';
    }
    if (value < 1 || value > 20) {
      return 'Series deben estar entre 1 y 20';
    }
    return null;
  },
};

// ============================================
// VALIDACIÓN COMPUESTA
// ============================================
export function validateFields(
  fields: Record<string, any>,
  rules: Record<string, ((value: any) => string | null)[]>
): ValidationError[] {
  const errors: ValidationError[] = [];

  for (const [field, value] of Object.entries(fields)) {
    const fieldRules = rules[field];
    if (fieldRules) {
      for (const rule of fieldRules) {
        const error = rule(value);
        if (error) {
          errors.push({ field, message: error });
          break; // Solo el primer error por campo
        }
      }
    }
  }

  return errors;
}

// ============================================
// FORMATO DE FECHAS
// ============================================
export function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRelativeDate(date: Date | string): string {
  const d = new Date(date);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return 'Hoy';
  } else if (diffDays === 1) {
    return 'Ayer';
  } else if (diffDays < 7) {
    return `Hace ${diffDays} días`;
  } else if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return `Hace ${weeks} semana${weeks > 1 ? 's' : ''}`;
  } else {
    return formatDate(date);
  }
}

// ============================================
// FORMATO DE NÚMEROS
// ============================================
export function formatWeight(weight: number): string {
  return `${weight.toFixed(1)} kg`;
}

export function formatNumber(num: number): string {
  return num.toLocaleString('es-ES');
}

// ============================================
// GENERADORES DE ID
// ============================================
export function generateId(): string {
  return crypto.randomUUID();
}

// ============================================
// CONVERSIÓN DE IMÁGENES
// ============================================
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function validateImage(file: File): string | null {
  const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  const maxSize = 2 * 1024 * 1024; // 2MB

  if (!validTypes.includes(file.type)) {
    return 'Formato inválido. Usa JPG, PNG, GIF o WebP';
  }

  if (file.size > maxSize) {
    return 'Imagen muy grande. Máximo 2MB';
  }

  return null;
}

// ============================================
// DÍAS DE LA SEMANA
// ============================================
export const WEEKDAYS = [
  { value: 'Lunes', label: 'Lunes', short: 'Lun' },
  { value: 'Martes', label: 'Martes', short: 'Mar' },
  { value: 'Miércoles', label: 'Miércoles', short: 'Mié' },
  { value: 'Jueves', label: 'Jueves', short: 'Jue' },
  { value: 'Viernes', label: 'Viernes', short: 'Vie' },
  { value: 'Sábado', label: 'Sábado', short: 'Sáb' },
  { value: 'Domingo', label: 'Domingo', short: 'Dom' },
];

// ============================================
// EJERCICIOS PREDEFINIDOS
// ============================================
export const COMMON_EXERCISES = [
  'Press de banca',
  'Sentadilla',
  'Peso muerto',
  'Dominadas',
  'Press militar',
  'Curl de bíceps',
  'Extensiones de tríceps',
  'Remo con barra',
  'Prensa de piernas',
  'Curl femoral',
  'Extensión de cuádriceps',
  'Elevaciones de talón',
  'Cruce de poleas',
  'Face pull',
  'Plancha',
  'Abdominales',
  'Hip thrust',
  'Peso muerto rumano',
  'Zancadas',
  'Fondos en paralelas',
];

// ============================================
// COLORES PREDEFINIDOS PARA TEMAS
// ============================================
export const PRESET_COLORS = [
  { name: 'Azul', value: '#3b82f6' },
  { name: 'Verde', value: '#10b981' },
  { name: 'Rojo', value: '#ef4444' },
  { name: 'Naranja', value: '#f97316' },
  { name: 'Púrpura', value: '#8b5cf6' },
  { name: 'Rosa', value: '#ec4899' },
  { name: 'Cyan', value: '#06b6d4' },
  { name: 'Amarillo', value: '#eab308' },
];

// ============================================
// DETECCIÓN DE PROGRESO
// ============================================
export function detectProgress(
  current: { weight: number; reps: number },
  previous: { weight: number; reps: number }
): 'up' | 'down' | 'flat' {
  const currentVolume = current.weight * current.reps;
  const previousVolume = previous.weight * previous.reps;

  if (currentVolume > previousVolume) return 'up';
  if (currentVolume < previousVolume) return 'down';
  return 'flat';
}

// ============================================
// DESCARGA DE ARCHIVOS
// ============================================
export function downloadJSON(data: object, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ============================================
// LECTURA DE ARCHIVOS
// ============================================
export function readJSONFile(file: File): Promise<any> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        resolve(data);
      } catch (err) {
        reject(new Error('Archivo JSON inválido'));
      }
    };
    reader.onerror = () => reject(new Error('Error al leer archivo'));
    reader.readAsText(file);
  });
}

// ============================================
// PREVENCIÓN DE DUPLICADOS
// ============================================
export function normalizeString(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function isDuplicate(
  newItem: string,
  existingItems: string[],
  threshold: number = 0.9
): boolean {
  const normalizedNew = normalizeString(newItem);
  
  return existingItems.some(item => {
    const normalizedItem = normalizeString(item);
    
    // Coincidencia exacta
    if (normalizedNew === normalizedItem) return true;
    
    // Similitud simple (para nombres muy parecidos)
    const longer = normalizedNew.length > normalizedItem.length ? normalizedNew : normalizedItem;
    const shorter = normalizedNew.length > normalizedItem.length ? normalizedItem : normalizedNew;
    
    if (longer.includes(shorter) && shorter.length / longer.length >= threshold) {
      return true;
    }
    
    return false;
  });
}

// ============================================
// MANEJO DE ERRORES
// ============================================
export function handleError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  return 'Ha ocurrido un error inesperado';
}

// ============================================
// DEBOUNCE
// ============================================
export function debounce<T extends (...args: any[]) => void>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}
