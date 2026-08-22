export type PrimaryCurrency = "IDR" | "USD";

const STORAGE_KEYS = {
  HIDE_NOMINAL: "ledger_hide_nominal",
  PRIMARY_CURRENCY: "ledger_primary_currency",
  USD_EXCHANGE_RATE: "ledger_usd_exchange_rate",
};

/**
 * Default fallback exchange rate (1 USD = 16,250 IDR).
 */
export const DEFAULT_USD_IDR_RATE = 16250;

/**
 * Get active primary currency preference ("IDR" | "USD").
 */
export function getPrimaryCurrency(): PrimaryCurrency {
  try {
    if (typeof window === "undefined") return "IDR";
    const stored = localStorage.getItem(STORAGE_KEYS.PRIMARY_CURRENCY);
    return stored === "USD" ? "USD" : "IDR";
  } catch {
    return "IDR";
  }
}

/**
 * Set active primary currency in localStorage.
 */
export function setPrimaryCurrencyStorage(curr: PrimaryCurrency): void {
  try {
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.PRIMARY_CURRENCY, curr);
      window.dispatchEvent(new Event("ledger_settings_change"));
    }
  } catch (e) {
    console.error(e);
  }
}

/**
 * Get current USD to IDR exchange rate.
 */
export function getUSDExchangeRate(): number {
  try {
    if (typeof window === "undefined") return DEFAULT_USD_IDR_RATE;
    const stored = localStorage.getItem(STORAGE_KEYS.USD_EXCHANGE_RATE);
    const parsed = stored ? parseFloat(stored) : NaN;
    return isNaN(parsed) || parsed <= 0 ? DEFAULT_USD_IDR_RATE : parsed;
  } catch {
    return DEFAULT_USD_IDR_RATE;
  }
}

/**
 * Set current USD to IDR exchange rate in localStorage.
 */
export function setUSDExchangeRateStorage(rate: number): void {
  try {
    if (typeof window !== "undefined" && rate > 0) {
      localStorage.setItem(STORAGE_KEYS.USD_EXCHANGE_RATE, String(rate));
      window.dispatchEvent(new Event("ledger_settings_change"));
    }
  } catch (e) {
    console.error(e);
  }
}

/**
 * Convert base IDR amount to target currency.
 */
export function convertIDRToCurrency(
  valIDR: number | string | null | undefined,
  targetCurrency?: PrimaryCurrency
): number {
  if (valIDR === null || valIDR === undefined || valIDR === "") return 0;
  const num = typeof valIDR === "string" ? parseFloat(valIDR) : valIDR;
  if (isNaN(num)) return 0;

  const curr = targetCurrency || getPrimaryCurrency();
  if (curr === "USD") {
    const rate = getUSDExchangeRate();
    return num / rate;
  }
  return num;
}

/**
 * Check if the user has enabled "Hide Nominal" / Privacy mode.
 */
export function isNominalHidden(): boolean {
  try {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(STORAGE_KEYS.HIDE_NOMINAL) === "true";
  } catch {
    return false;
  }
}

/**
 * Format a number/nominal value based on active Primary Currency (IDR or USD).
 * - When USD is active: converts IDR to USD ($61.54)
 * - When IDR is active: formats as Rp 1.000.000
 * - forceCurrency: override with "IDR" or "USD" if needed (e.g. for IDX stocks)
 */
export function formatIDR(
  value: number | string | null | undefined,
  forceShow = false,
  forceCurrency?: PrimaryCurrency
): string {
  const activeCurrency = forceCurrency || getPrimaryCurrency();

  if (isNominalHidden() && !forceShow) {
    return activeCurrency === "USD" ? "$ ****" : "Rp ****";
  }

  if (value === null || value === undefined || value === "") {
    return activeCurrency === "USD" ? "$ —" : "Rp —";
  }

  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num)) return activeCurrency === "USD" ? "$ —" : "Rp —";

  if (activeCurrency === "USD") {
    const valUSD = forceCurrency === "USD" ? num : num / getUSDExchangeRate();
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(valUSD);
  }

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

/**
 * Format as compact value (e.g. Rp 2,4 Jt or $2.4K / $150.00 in USD mode).
 */
export function formatIDRCompact(
  value: number | null | undefined,
  forceShow = false,
  forceCurrency?: PrimaryCurrency
): string {
  const activeCurrency = forceCurrency || getPrimaryCurrency();

  if (isNominalHidden() && !forceShow) {
    return activeCurrency === "USD" ? "$ ****" : "Rp ****";
  }

  if (value === null || value === undefined || isNaN(value)) {
    return activeCurrency === "USD" ? "$ —" : "Rp —";
  }

  if (activeCurrency === "USD") {
    const valUSD = forceCurrency === "USD" ? value : value / getUSDExchangeRate();
    const absVal = Math.abs(valUSD);

    if (absVal >= 1_000_000_000) {
      return `$${(valUSD / 1_000_000_000).toFixed(1)}B`;
    }
    if (absVal >= 1_000_000) {
      return `$${(valUSD / 1_000_000).toFixed(1)}M`;
    }
    if (absVal >= 1_000) {
      return `$${(valUSD / 1_000).toFixed(1)}K`;
    }
    return `$${valUSD.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  // Indonesian Rupiah Compact
  const absValue = Math.abs(value);
  if (absValue >= 1_000_000_000) {
    return `Rp ${(value / 1_000_000_000).toFixed(1)} M`;
  }
  if (absValue >= 1_000_000) {
    return `Rp ${(value / 1_000_000).toFixed(1)} Jt`;
  }
  if (absValue >= 1_000) {
    return `Rp ${(value / 1_000).toFixed(1)} Rb`;
  }
  return formatIDR(value, forceShow, "IDR");
}

/**
 * Format any currency dynamically (IDR, USD, JPY, EUR, GBP, SGD, HKD, CHF, CNY, etc.).
 * - Crypto defaults to USD ($) or IDR based on parameter
 * - Indonesian stocks (.JK) default to IDR (Rp)
 * - Foreign stocks format in their native country's currency
 */
export function formatCurrencyAuto(
  val: number | null | undefined,
  isUsdOrCurrency: boolean | string = false,
  forceShow = false,
  isIndonesianStock = false
): string {
  if (val === null || val === undefined || isNaN(Number(val))) return "—";

  if (isIndonesianStock) {
    return formatIDR(val, forceShow, "IDR");
  }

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

