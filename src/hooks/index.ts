// ============================================
// GYNTRIX - HOOKS PERSONALIZADOS
// © APV Labs - Propiedad intelectual de APV Labs
// ============================================

import { useState, useCallback, useEffect } from 'react';
import { useAppStore } from '@/store';
import type { ValidationError } from '@/types';

// ============================================
// HOOK DE VALIDACIÓN
// ============================================
export function useValidation() {
  const [errors, setErrors] = useState<ValidationError[]>([]);

  const validate = useCallback((fields: Record<string, any>, rules: Record<string, (value: any) => string | null>) => {
    const newErrors: ValidationError[] = [];
    
    for (const [field, value] of Object.entries(fields)) {
      const rule = rules[field];
      if (rule) {
        const error = rule(value);
        if (error) {
          newErrors.push({ field, message: error });
        }
      }
    }
    
    setErrors(newErrors);
    return newErrors.length === 0;
  }, []);

  const clearErrors = useCallback(() => {
    setErrors([]);
  }, []);

  const getError = useCallback((field: string) => {
    return errors.find(e => e.field === field)?.message || null;
  }, [errors]);

  return { errors, validate, clearErrors, getError };
}

// ============================================
// HOOK DE FORMULARIO
// ============================================
export function useForm<T extends Record<string, any>>(initialValues: T) {
  const [values, setValues] = useState<T>(initialValues);
  const [touched, setTouched] = useState<Record<keyof T, boolean>>({} as Record<keyof T, boolean>);

  const handleChange = useCallback((field: keyof T, value: any) => {
    setValues(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleBlur = useCallback((field: keyof T) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  }, []);

  const reset = useCallback(() => {
    setValues(initialValues);
    setTouched({} as Record<keyof T, boolean>);
  }, [initialValues]);

  const setValue = useCallback((field: keyof T, value: any) => {
    setValues(prev => ({ ...prev, [field]: value }));
  }, []);

  return {
    values,
    touched,
    handleChange,
    handleBlur,
    reset,
    setValue,
  };
}

// ============================================
// HOOK DE CLIENTE SELECCIONADO
// ============================================
export function useSelectedClient() {
  const { selectedClientId, getClientById } = useAppStore();
  
  const client = selectedClientId ? getClientById(selectedClientId) : null;
  
  return {
    clientId: selectedClientId,
    client,
    exists: !!client,
  };
}

// ============================================
// HOOK DE RUTINAS POR CLIENTE
// ============================================
export function useClientRoutines(clientId: string | null) {
  const { routines, loadRoutines } = useAppStore();
  
  useEffect(() => {
    if (clientId) {
      loadRoutines(clientId);
    }
  }, [clientId, loadRoutines]);

  const clientRoutines = routines.filter(r => r.clientId === clientId);
  
  return {
    routines: clientRoutines,
    hasRoutines: clientRoutines.length > 0,
  };
}

// ============================================
// HOOK DE ENTRENAMIENTOS POR CLIENTE
// ============================================
export function useClientWorkouts(clientId: string | null) {
  const { workouts, loadWorkouts } = useAppStore();
  
  useEffect(() => {
    if (clientId) {
      loadWorkouts(clientId);
    }
  }, [clientId, loadWorkouts]);

  const clientWorkouts = workouts.filter(w => w.clientId === clientId);
  
  return {
    workouts: clientWorkouts,
    hasWorkouts: clientWorkouts.length > 0,
    lastWorkout: clientWorkouts[0] || null,
    totalWorkouts: clientWorkouts.length,
  };
}

// ============================================
// HOOK DE TEMA DINÁMICO
// ============================================
export function useDynamicTheme() {
  const { gymConfig } = useAppStore();

  useEffect(() => {
    if (gymConfig?.primaryColor) {
      document.documentElement.style.setProperty('--gym-primary', gymConfig.primaryColor);
    }
    if (gymConfig?.secondaryColor) {
      document.documentElement.style.setProperty('--gym-secondary', gymConfig.secondaryColor);
    }
  }, [gymConfig?.primaryColor, gymConfig?.secondaryColor]);

  return {
    primaryColor: gymConfig?.primaryColor || '#3b82f6',
    secondaryColor: gymConfig?.secondaryColor || '#10b981',
    gymName: gymConfig?.name || 'Gyntrix',
    logo: gymConfig?.logo,
  };
}

// ============================================
// HOOK DE NOTIFICACIÓN
// ============================================
export function useNotification() {
  const [notification, setNotification] = useState<{
    message: string;
    type: 'success' | 'error' | 'info';
    visible: boolean;
  }>({ message: '', type: 'info', visible: false });

  const show = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setNotification({ message, type, visible: true });
    setTimeout(() => {
      setNotification(prev => ({ ...prev, visible: false }));
    }, 3000);
  }, []);

  const hide = useCallback(() => {
    setNotification(prev => ({ ...prev, visible: false }));
  }, []);

  return {
    notification,
    show,
    hide,
  };
}

// ============================================
// HOOK DE CONFIRMACIÓN
// ============================================
export function useConfirm() {
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const confirm = useCallback((title: string, message: string, onConfirm: () => void) => {
    setConfirmState({
      isOpen: true,
      title,
      message,
      onConfirm,
    });
  }, []);

  const close = useCallback(() => {
    setConfirmState(prev => ({ ...prev, isOpen: false }));
  }, []);

  const handleConfirm = useCallback(() => {
    confirmState.onConfirm();
    close();
  }, [confirmState.onConfirm, close]);

  return {
    confirmState,
    confirm,
    close,
    handleConfirm,
  };
}
