// src/components/ui/Toaster.tsx
import { useSyncExternalStore, useState, useEffect, useCallback } from "react";
import { X, CheckCircle2, XCircle, Info, AlertTriangle } from "lucide-react";
import { toastStore, type ToastItem } from "@lib/toast";

const ICONS = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
  warning: AlertTriangle,
};

const COLORS: Record<ToastItem["type"], string> = {
  success: "border-[var(--green)] text-[var(--green-text)]",
  error: "border-[var(--danger)] text-[var(--danger)]",
  info: "border-[var(--border)] text-[var(--text-h)]",
  warning: "border-yellow-500 text-yellow-500",
};

const TOAST_HEIGHT = 64; // perkiraan tinggi 1 toast (px)
const TOAST_GAP = 8; // sama dengan gap-2

function ToastCard({
  item,
  index,
  onClose,
}: {
  item: ToastItem;
  index: number;
  onClose: (id: string) => void;
}) {
  const [isLeaving, setIsLeaving] = useState(false);
  const Icon = ICONS[item.type];
  const startLeave = useCallback(() => setIsLeaving(true), []);

  useEffect(() => {
    const timer = setTimeout(startLeave, item.duration - 250);
    return () => clearTimeout(timer);
  }, [item.duration, startLeave]);

  useEffect(() => {
    if (!isLeaving) return;
    const timer = setTimeout(() => onClose(item.id), 250);
    return () => clearTimeout(timer);
  }, [isLeaving, onClose, item.id]);
  // console.log("isLeaving :", isLeaving);

  return (
    <div
      // absolute + top di-transition -> reposisi jadi ikut mulus,
      // bukan loncat instan seperti kalau pakai flex-col biasa.
      style={{ top: index * (TOAST_HEIGHT + TOAST_GAP) }}
      className={`absolute right-0 pointer-events-auto flex items-start gap-3 w-80 max-w-[90vw]
        rounded-lg border bg-[var(--code-bg)] px-4 py-3 shadow-lg
        transition-[top] duration-400 ease-out
        ${COLORS[item.type]}
        ${isLeaving ? "animate-toast-out" : "animate-toast-in"}`}
    >
      <Icon size={18} className="shrink-0 mt-0.5" />
      <p className="flex-1 text-sm text-[var(--text-h)] leading-snug">
        {item.message}
      </p>
      <button
        onClick={startLeave}
        className="text-[var(--text)] hover:text-[var(--text-h)] cursor-pointer shrink-0"
        aria-label="Dismiss"
      >
        <X size={16} />
      </button>
    </div>
  );
}

export function Toaster() {
  const toasts = useSyncExternalStore(
    toastStore.subscribe,
    toastStore.getSnapshot,
  );

  return (
    <div className="fixed top-4 right-4 z-[100] w-80 max-w-[90vw] pointer-events-none">
      {toasts.map((t, index) => (
        <ToastCard
          key={t.id}
          item={t}
          index={index}
          onClose={toastStore.removeToast}
        />
      ))}
    </div>
  );
}

