// src/lib/toast.ts
export type ToastType = "success" | "error" | "info" | "warning";

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
  duration: number;
}

type Listener = (toasts: ToastItem[]) => void;

let toasts: ToastItem[] = [];
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((listener) => listener(toasts));
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function addToast(type: ToastType, message: string, duration = 4000) {
  const id = crypto.randomUUID();
  // Toast baru ditaruh paling depan array -> render paling atas,
  // yang lama otomatis terdorong ke bawah.
  toasts = [{ id, type, message, duration }, ...toasts];
  emit();
  return id;
}

function removeToast(id: string) {
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}

export const toastStore = {
  subscribe,
  removeToast,
  getSnapshot: () => toasts,
};

export const toast = {
  success: (message: string, duration?: number) =>
    addToast("success", message, duration),
  error: (message: string, duration?: number) =>
    addToast("error", message, duration),
  info: (message: string, duration?: number) =>
    addToast("info", message, duration),
  warning: (message: string, duration?: number) =>
    addToast("warning", message, duration),
};
