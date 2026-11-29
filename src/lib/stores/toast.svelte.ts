export type ToastType = "success" | "error" | "info";

export interface ToastItem {
  id: number;
  type: ToastType;
  message: string;
}

class ToastStore {
  items = $state<ToastItem[]>([]);
  private nextId = 1;

  show(message: string, type: ToastType = "info", duration = 3500) {
    const id = this.nextId++;
    this.items = [{ id, type, message }, ...this.items];
    setTimeout(() => {
      this.dismiss(id);
    }, duration);
  }

  success(message: string) {
    this.show(message, "success");
  }

  error(message: string) {
    this.show(message, "error", 4500);
  }

  dismiss(id: number) {
    this.items = this.items.filter((t) => t.id !== id);
  }
}

export const toast = new ToastStore();
