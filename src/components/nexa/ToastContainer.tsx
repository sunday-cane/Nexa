"use client";

import { useNexaStore } from "@/hooks/useNexaStore";

export function ToastContainer() {
  const { toasts, dismissToast } = useNexaStore();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`toast toast-${t.type}`}
          role="status"
          onClick={() => dismissToast(t.id)}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
