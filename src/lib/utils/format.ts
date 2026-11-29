import { settingsStore, type PrimaryCurrency } from "$lib/stores/settings.svelte";

export type { PrimaryCurrency };

export function formatCurrency(
  amount: number | string | null | undefined,
  currency: PrimaryCurrency = settingsStore.currency
): string {
  if (settingsStore.hideNominal) return "••••••••";
  const raw = typeof amount === "string" ? parseFloat(amount) : (amount ?? 0);
  const num = Number.isNaN(raw) ? 0 : raw;
  const converted = currency === "USD" ? num / settingsStore.usdRate : num;

  return new Intl.NumberFormat(currency === "USD" ? "en-US" : "id-ID", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "USD" ? 2 : 0,
  }).format(converted);
}

export function formatRawCurrency(
  amount: number | string | null | undefined,
  currencyCode = "IDR"
): string {
  if (settingsStore.hideNominal) return "••••••••";
  const raw = typeof amount === "string" ? parseFloat(amount) : (amount ?? 0);
  const num = Number.isNaN(raw) ? 0 : raw;
  const isIdr = currencyCode.toUpperCase() === "IDR";

  return new Intl.NumberFormat(isIdr ? "id-ID" : "en-US", {
    style: "currency",
    currency: currencyCode.toUpperCase(),
    maximumFractionDigits: isIdr ? 0 : 2,
  }).format(num);
}

export function formatDate(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return "-";
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}
