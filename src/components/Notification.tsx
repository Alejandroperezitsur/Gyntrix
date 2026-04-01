import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';
import { useEffect } from 'react';

interface NotificationProps {
  message: string;
  type: 'success' | 'error' | 'info';
  visible: boolean;
  onClose: () => void;
}

export function Notification({ message, type, visible, onClose }: NotificationProps) {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(onClose, 3000);
      return () => clearTimeout(timer);
    }
  }, [visible, onClose]);

  if (!visible) return null;

  const icons = {
    success: <CheckCircle className="w-5 h-5" />,
    error: <AlertCircle className="w-5 h-5" />,
    info: <Info className="w-5 h-5" />,
  };

  const styles = {
    success: 'bg-green-500 text-white shadow-green-500/25',
    error: 'bg-red-500 text-white shadow-red-500/25',
    info: 'bg-blue-500 text-white shadow-blue-500/25',
  };

  return (
    <div className="fixed top-4 left-4 right-4 z-50 flex justify-center pointer-events-none">
      <div 
        className={`
          pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg
          animate-in slide-in-from-top-4 fade-in
          ${styles[type]}
        `}
      >
        {icons[type]}
        <span className="font-medium">{message}</span>
        <button 
          onClick={onClose}
          className="ml-2 opacity-70 hover:opacity-100 transition-opacity"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
