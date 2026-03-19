import { useState, useCallback, useEffect } from 'react';
import { X, CheckCircle, AlertTriangle, Info } from 'lucide-react';

let toastId = 0;
let globalAddToast = null;

export function useToast() {
  const addToast = useCallback((message, type = 'info') => {
    if (globalAddToast) globalAddToast(message, type);
  }, []);
  return { addToast };
}

function ToastItem({ toast, onRemove }) {
  useEffect(() => {
    const t = setTimeout(() => onRemove(toast.id), 3500);
    return () => clearTimeout(t);
  }, [toast.id, onRemove]);

  const icons = {
    success: <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />,
    warning: <AlertTriangle className="w-4 h-4 text-yellow-400 shrink-0" />,
    info: <Info className="w-4 h-4 text-cyan-400 shrink-0" />,
  };

  const borders = {
    success: 'border-green-500/40',
    warning: 'border-yellow-500/40',
    info: 'border-cyan-500/40',
  };

  return (
    <div className={`flex items-start gap-3 bg-slate-800 border ${borders[toast.type] || borders.info} rounded-xl px-4 py-3 shadow-2xl min-w-64 max-w-80 animate-pulse`}
      style={{ animation: 'slideIn 0.2s ease-out' }}>
      {icons[toast.type] || icons.info}
      <p className="text-sm text-slate-200 flex-1 leading-snug">{toast.message}</p>
      <button onClick={() => onRemove(toast.id)} className="text-slate-500 hover:text-slate-300 cursor-pointer shrink-0">
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = ++toastId;
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  useEffect(() => {
    globalAddToast = addToast;
    return () => { globalAddToast = null; };
  }, [addToast]);

  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => (
        <div key={t.id} className="pointer-events-auto">
          <ToastItem toast={t} onRemove={removeToast} />
        </div>
      ))}
    </div>
  );
}
