import { createContext, useCallback, useContext, useRef, useState, ReactNode } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleCheck, faCircleExclamation, faCircleInfo, faXmark } from '@fortawesome/free-solid-svg-icons';

type ToastVariant = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
  leaving: boolean;
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const VARIANT_STYLES: Record<ToastVariant, { icon: typeof faCircleCheck; classes: string }> = {
  success: { icon: faCircleCheck, classes: 'bg-white border-primary/20 text-primary' },
  error: { icon: faCircleExclamation, classes: 'bg-white border-red-200 text-red-500' },
  info: { icon: faCircleInfo, classes: 'bg-white border-gray-200 text-gray-500' },
};

const AUTO_DISMISS_MS = 4000;
const LEAVE_ANIMATION_MS = 200;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => {
      setToasts((current) => current.filter((t) => t.id !== id));
    }, LEAVE_ANIMATION_MS);
  }, []);

  const showToast = useCallback((message: string, variant: ToastVariant = 'success') => {
    const id = nextId.current++;
    setToasts((current) => [...current, { id, message, variant, leaving: false }]);
    setTimeout(() => dismiss(id), AUTO_DISMISS_MS);
  }, [dismiss]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed top-5 right-5 z-[100] flex flex-col gap-2 w-full max-w-sm pointer-events-none">
        {toasts.map((toast) => {
          const style = VARIANT_STYLES[toast.variant];
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border shadow-lg px-4 py-3 overflow-hidden ${style.classes} ${
                toast.leaving ? 'animate-toast-out' : 'animate-toast-in'
              }`}
            >
              <FontAwesomeIcon icon={style.icon} className="mt-0.5 shrink-0" />
              <p className="text-sm font-medium text-gray-800 flex-1">{toast.message}</p>
              <button
                onClick={() => dismiss(toast.id)}
                className="text-gray-400 hover:text-gray-600 shrink-0"
                aria-label="Fermer"
              >
                <FontAwesomeIcon icon={faXmark} size="sm" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast doit être utilisé à l\'intérieur de <ToastProvider>');
  return ctx;
}

export const extractErrorMessage = (err: any): string => {
  if (err?.response) return err.response.data?.message || `Erreur serveur (${err.response.status})`;
  if (err?.request) return 'Serveur injoignable — vérifiez votre connexion';
  return err?.message || 'Erreur inconnue';
};
