import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import {
  ToastContext,
  setGlobalToastHandler,
  type ToastItem,
  type ToastVariant,
} from '@/app/toast/toastStore';

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (item: Omit<ToastItem, 'id'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { ...item, id }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 5000);
    },
    [dismissToast],
  );

  useEffect(() => {
    setGlobalToastHandler(toast);
    return () => {
      setGlobalToastHandler(null);
    };
  }, [toast]);

  const variantStyles: Record<ToastVariant, string> = {
    success:
      'border-emerald-500/30 bg-white text-slate-900 dark:border-emerald-500/30 dark:bg-[#13222B] dark:text-slate-100',
    error:
      'border-rose-500/40 bg-white text-slate-900 dark:border-rose-500/40 dark:bg-[#13222B] dark:text-slate-100',
    warning:
      'border-amber-500/40 bg-white text-slate-900 dark:border-amber-500/40 dark:bg-[#13222B] dark:text-slate-100',
    info: 'border-teal-500/30 bg-white text-slate-900 dark:border-teal-500/30 dark:bg-[#13222B] dark:text-slate-100',
  };

  const renderIcon = (variant: ToastVariant) => {
    switch (variant) {
      case 'success':
        return <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 shrink-0 text-rose-500" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 shrink-0 text-amber-500" />;
      case 'info':
        return <Info className="h-5 w-5 shrink-0 text-teal-400" />;
    }
  };

  return (
    <ToastContext.Provider value={{ toast, dismissToast }}>
      {children}

      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
      >
        {toasts.map((item) => (
          <div
            key={item.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-4 shadow-lg transition-all ${variantStyles[item.variant]}`}
          >
            {renderIcon(item.variant)}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{item.title}</p>
              {item.description && (
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(item.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-[#1C303C] dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}