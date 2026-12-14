import { createContext, useCallback, useState } from 'react';
import { FiCheckCircle, FiAlertCircle, FiInfo, FiX } from 'react-icons/fi';

export const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'info', duration = 4000) => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => removeToast(id), duration);
    },
    [removeToast]
  );

  const toast = {
    success: (msg) => showToast(msg, 'success'),
    error: (msg) => showToast(msg, 'error', 5000),
    info: (msg) => showToast(msg, 'info'),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="no-print fixed bottom-5 right-5 z-50 flex max-w-sm flex-col gap-2.5">
        {toasts.map((t) => {
          const styles =
            t.type === 'success'
              ? 'border-emerald-500/40 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/95 dark:text-emerald-100'
              : t.type === 'error'
              ? 'border-red-500/40 bg-red-50 text-red-950 dark:bg-red-950/95 dark:text-red-100'
              : 'border-cinema-border bg-cinema-card/95 text-cinema-text';
          const Icon =
            t.type === 'success'
              ? FiCheckCircle
              : t.type === 'error'
              ? FiAlertCircle
              : FiInfo;
          return (
            <div
              key={t.id}
              className={`flex items-start gap-3 rounded-xl border px-4 py-3 shadow-cinematic backdrop-blur-md transition-all ${styles}`}
            >
              <Icon className="mt-0.5 h-5 w-5 shrink-0" />
              <p className="flex-1 text-sm font-medium">{t.message}</p>
              <button
                onClick={() => removeToast(t.id)}
                className="opacity-70 hover:opacity-100"
                aria-label="Close notification"
              >
                <FiX className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
