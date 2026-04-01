import { TrendingUp, Minus, TrendingDown } from 'lucide-react';
import type { ProgressStatus } from '@/types';

interface ProgressIndicatorProps {
  status: ProgressStatus;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function ProgressIndicator({ 
  status, 
  showLabel = true,
  size = 'md' 
}: ProgressIndicatorProps) {
  const config = {
    progress: {
      icon: TrendingUp,
      label: 'Progreso',
      className: 'bg-green-100 text-green-700 border-green-200',
      iconClass: 'text-green-500',
    },
    stable: {
      icon: Minus,
      label: 'Estable',
      className: 'bg-amber-100 text-amber-700 border-amber-200',
      iconClass: 'text-amber-500',
    },
    stalled: {
      icon: TrendingDown,
      label: 'Estancado',
      className: 'bg-red-100 text-red-700 border-red-200',
      iconClass: 'text-red-500',
    },
  };

  const { icon: Icon, label, className, iconClass } = config[status];

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-3 py-1 text-sm gap-1.5',
    lg: 'px-4 py-2 text-base gap-2',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  return (
    <span className={`
      inline-flex items-center rounded-full border font-medium
      ${className}
      ${sizeClasses[size]}
    `}>
      <Icon className={`${iconSizes[size]} ${iconClass}`} />
      {showLabel && <span>{label}</span>}
    </span>
  );
}
