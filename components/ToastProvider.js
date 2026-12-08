'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const ToastContext = createContext({ showToast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export default function ToastProvider({ children }) {
  const [toast, setToast] = useState({ message: '', visible: false });
  const timer = useRef(null);

  const showToast = useCallback(message => {
    clearTimeout(timer.current);
    setToast({ message, visible: true });
    timer.current = setTimeout(() => {
      setToast(current => ({ ...current, visible: false }));
    }, 2800);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        className={'toast' + (toast.visible ? ' show' : '')}
        id="toast"
        role="status"
        aria-live="polite"
      >
        {toast.message}
      </div>
    </ToastContext.Provider>
  );
}
