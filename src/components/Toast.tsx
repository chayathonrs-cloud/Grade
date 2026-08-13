import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'error' | 'warning' | 'success' | 'info';
  title: string;
  message: string;
}

interface ToastProps {
  toasts: ToastMessage[];
  onClose: (id: string) => void;
}

export const ToastContainer: React.FC<ToastProps> = ({ toasts, onClose }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-md w-full px-4 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-start p-4 rounded-xl shadow-lg border transition-all transform translate-y-0 ${
            toast.type === 'error'
              ? 'bg-white text-rose-900 border-rose-200'
              : toast.type === 'warning'
              ? 'bg-white text-amber-900 border-amber-200'
              : toast.type === 'success'
              ? 'bg-white text-emerald-900 border-emerald-200'
              : 'bg-white text-blue-900 border-blue-200'
          }`}
        >
          <div className="mr-3 mt-0.5 shrink-0">
            {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-rose-600" />}
            {toast.type === 'warning' && <AlertCircle className="w-5 h-5 text-amber-600" />}
            {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
            {toast.type === 'info' && <Info className="w-5 h-5 text-blue-600" />}
          </div>
          <div className="flex-1 text-xs">
            <h4 className="font-bold text-sm text-slate-900 mb-0.5">{toast.title}</h4>
            <p className="text-slate-600 leading-relaxed">{toast.message}</p>
          </div>
          <button
            onClick={() => onClose(toast.id)}
            className="ml-3 shrink-0 p-1 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-lg transition"
            aria-label="Close alert"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
