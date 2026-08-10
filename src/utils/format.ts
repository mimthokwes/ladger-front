// src/utils/format.ts

/**
 * Check if the user has enabled "Hide Nominal" / Privacy mode.
 */
export function isNominalHidden(): boolean {
  try {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("ledger_hide_nominal") === "true";
  } catch {
    return false;
  }
}

/**
 * Format a number as Indonesian Rupiah.
 * e.g. 2415800 → "Rp 2.415.800" (or "Rp ****" in privacy mode)
 */
export function formatIDR(
  value: number | string | null | undefined,
  forceShow = false
): string {
  if (isNominalHidden() && !forceShow) {
    return "Rp ****";
  }
  if (value === null || value === undefined || value === "") return "Rp —";
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num)) return "Rp —";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

/**
 * Format as compact IDR — e.g. 2415800 → "Rp 2,4 Jt" (or "Rp ****" in privacy mode)
 */
export function formatIDRCompact(
  value: number | null | undefined,
  forceShow = false
): string {
  if (isNominalHidden() && !forceShow) {
    return "Rp ****";
  }
  if (value === null || value === undefined) return "Rp —";
  if (Math.abs(value) >= 1_000_000_000) {
    return `Rp ${(value / 1_000_000_000).toFixed(1)} M`;
  }
  if (Math.abs(value) >= 1_000_000) {
    return `Rp ${(value / 1_000_000).toFixed(1)} Jt`;
  }
  if (Math.abs(value) >= 1_000) {
    return `Rp ${(value / 1_000).toFixed(1)} Rb`;
  }
  return formatIDR(value, forceShow);
}

/**
 * Format any currency dynamically (IDR, USD, JPY, EUR, GBP, SGD, HKD, CHF, CNY, etc.).
 * - Crypto defaults to USD ($)
 * - Indonesian stocks default to IDR (Rp)
 * - Foreign stocks format in their native country's currency
 * Accepts boolean (isUsd) or any currency string.
 */
export function formatCurrencyAuto(
  val: number | null | undefined,
  isUsdOrCurrency: boolean | string = false,
  forceShow = false
): string {
  if (val === null || val === undefined || isNaN(Number(val))) return "—";

  let currencyCode = "IDR";
  if (typeof isUsdOrCurrency === "boolean") {
    currencyCode = isUsdOrCurrency ? "USD" : "IDR";
  } else if (typeof isUsdOrCurrency === "string" && isUsdOrCurrency.trim()) {
    currencyCode = isUsdOrCurrency.trim().toUpperCase();
  }

  // Handle privacy masking
  if (isNominalHidden() && !forceShow) {
    if (currencyCode === "USD") return "$ ****";
    if (currencyCode === "JPY") return "¥ ****";
    if (currencyCode === "EUR") return "€ ****";
    if (currencyCode === "GBP") return "£ ****";
    if (currencyCode === "IDR") return "Rp ****";
    return `${currencyCode} ****`;
  }

  const num = Number(val);

  // Indonesian Rupiah special formatting
  if (currencyCode === "IDR") {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(num);
  }

  // Zero-decimal currencies (JPY, KRW, etc.)
  const isZeroDecimal = ["JPY", "KRW", "VND", "CLP", "PYG"].includes(currencyCode);

  try {
    const locale =
      currencyCode === "USD"
        ? "en-US"
        : currencyCode === "GBP"
        ? "en-GB"
        : currencyCode === "EUR"
        ? "de-DE"
        : currencyCode === "JPY"
        ? "ja-JP"
        : currencyCode === "SGD"
        ? "en-SG"
        : "en-US";

    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currencyCode,
      minimumFractionDigits: isZeroDecimal ? 0 : 2,
      maximumFractionDigits: isZeroDecimal ? 0 : 2,
    }).format(num);
  } catch {
    return `${currencyCode} ${num.toLocaleString(undefined, {
      minimumFractionDigits: isZeroDecimal ? 0 : 2,
      maximumFractionDigits: isZeroDecimal ? 0 : 2,
    })}`;
  }
}

/**
 * Format a percentage change with + or − sign and 2 decimal places.
 * e.g. 3.2 → "+3.20%", -1.5 → "−1.50%"
 */
export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

/**
 * Format a date string (ISO or YYYY-MM-DD) to a human-readable short date.
 * e.g. "2025-10-24" → "24 Okt 2025"
 */
export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

/**
 * Format to YYYY-MM-DD for API payloads.
 */
export function toISODate(date: Date): string {
  return date.toISOString().split("T")[0];
}

/**
 * Format a number/string into localized thousand dots for inputs (e.g. 1000000 → "1.000.000").
 */
export function formatThousand(val: string | number | null | undefined): string {
  if (val === null || val === undefined || val === "") return "";
  const str = typeof val === "number" ? val.toString() : val;
  const cleanStr = str.replace(/[^\d.,]/g, "").replace(/,/g, ".");
  const parts = cleanStr.split(".");
  const intPart = parts[0] || "0";
  const decimalPart = parts.length > 1 ? parts.slice(1).join("") : undefined;

  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  if (decimalPart !== undefined) {
    return `${formattedInt},${decimalPart}`;
  }
  return formattedInt;
}

/**
 * Parse formatted thousand dots input back to clean numeric string (e.g. "1.000.000,5" → "1000000.5").
 */
export function parseThousand(formatted: string): string {
  if (!formatted) return "";
  return formatted.replace(/\./g, "").replace(/,/g, ".");
}

/**
 * Format raw byte size into human readable string (e.g. 1024 → "1.0 KB", 2500000 → "2.4 MB")
 */
export function formatBytes(bytes: number | null | undefined, decimals = 1): string {
  if (!bytes || bytes <= 0) return "0 B";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

/**
 * Format date into relative human time (e.g. "Baru saja", "5m lalu", "2j lalu", "3 hari lalu")
 */
export function formatRelativeTime(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (isNaN(date.getTime())) return "—";

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) return "Baru saja";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}j lalu`;
  const diffDays = Math.floor(diffHour / 24);
  if (diffDays === 1) return "Kemarin";
  if (diffDays < 7) return `${diffDays} hari lalu`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} mgg lalu`;
  return formatDate(date);
}

