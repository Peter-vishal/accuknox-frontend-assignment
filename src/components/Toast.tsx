import { useEffect } from "react";
import { Check, X } from "lucide-react";
import { useDashboardStore } from "../store/useDashboardStore";

const TOAST_DURATION_MS = 3400;

export function Toast() {
  const toast = useDashboardStore((state) => state.toast);
  const dismissToast = useDashboardStore((state) => state.dismissToast);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => dismissToast(toast.id), TOAST_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [toast, dismissToast]);

  if (!toast) return null;

  return (
    <div className="toast" role="status" aria-live="polite">
      <span className="toast-icon" aria-hidden="true">
        <Check size={13} strokeWidth={3} />
      </span>
      <span className="toast-message">{toast.message}</span>
      <button type="button" className="toast-close" onClick={() => dismissToast(toast.id)} aria-label="Dismiss notification">
        <X size={14} />
      </button>
    </div>
  );
}
