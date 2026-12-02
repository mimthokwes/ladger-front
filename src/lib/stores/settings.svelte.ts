import { api } from "$lib/api";
import { toast } from "$lib/stores/toast.svelte";

export type PrimaryCurrency = "IDR" | "USD";
export type AccentTheme = "lime" | "blue" | "purple";

export interface AccentThemeOption {
  id: AccentTheme;
  name: string;
  hex: string;
  ink: string;
  subtle: string;
}

export const ACCENT_THEMES: Record<AccentTheme, AccentThemeOption> = {
  lime: {
    id: "lime",
    name: "Slime Green",
    hex: "#9CF82E",
    ink: "#0B0D0E",
    subtle: "rgba(156, 248, 46, 0.14)",
  },
  blue: {
    id: "blue",
    name: "Neon Blue",
    hex: "#00E5FF",
    ink: "#0B0D0E",
    subtle: "rgba(0, 229, 255, 0.14)",
  },
  purple: {
    id: "purple",
    name: "Royal Purple",
    hex: "#C084FC",
    ink: "#0B0D0E",
    subtle: "rgba(192, 132, 252, 0.16)",
  },
};

const STORAGE_KEYS = {
  HIDE_NOMINAL: "ledger_hide_nominal",
  PRIMARY_CURRENCY: "ledger_primary_currency",
  USD_EXCHANGE_RATE: "ledger_usd_exchange_rate",
  ACCENT_THEME: "ledger_accent_theme",
};

export const DEFAULT_USD_IDR_RATE = 16250;

function readInitialCurrency(): PrimaryCurrency {
  if (typeof window === "undefined") return "IDR";
  return localStorage.getItem(STORAGE_KEYS.PRIMARY_CURRENCY) === "USD" ? "USD" : "IDR";
}

function readInitialRate(): number {
  if (typeof window === "undefined") return DEFAULT_USD_IDR_RATE;
  const parsed = parseFloat(localStorage.getItem(STORAGE_KEYS.USD_EXCHANGE_RATE) ?? "");
  return Number.isNaN(parsed) || parsed <= 0 ? DEFAULT_USD_IDR_RATE : parsed;
}

function readInitialHidden(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(STORAGE_KEYS.HIDE_NOMINAL) === "true";
}

function readInitialAccent(): AccentTheme {
  if (typeof window === "undefined") return "lime";
  const saved = localStorage.getItem(STORAGE_KEYS.ACCENT_THEME);
  if (saved === "blue" || saved === "purple" || saved === "lime") return saved;
  return "lime";
}

export function applyAccentThemeToDom(theme: AccentTheme) {
  if (typeof document === "undefined") return;
  const cfg = ACCENT_THEMES[theme] ?? ACCENT_THEMES.lime;
  const root = document.documentElement.style;
  root.setProperty("--accent", cfg.hex);
  root.setProperty("--accent-ink", cfg.ink);
  root.setProperty("--accent-subtle", cfg.subtle);
  root.setProperty("--chart-lime", cfg.hex);
}

class SettingsStore {
  currency = $state<PrimaryCurrency>(readInitialCurrency());
  usdRate = $state<number>(readInitialRate());
  hideNominal = $state<boolean>(readInitialHidden());
  accentTheme = $state<AccentTheme>(readInitialAccent());
  loadingRate = $state<boolean>(false);

  constructor() {
    applyAccentThemeToDom(this.accentTheme);
  }

  get currencySymbol(): string {
    return this.currency === "USD" ? "$" : "Rp";
  }

  get accentHex(): string {
    return ACCENT_THEMES[this.accentTheme].hex;
  }

  setAccentTheme(theme: AccentTheme) {
    this.accentTheme = theme;
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.ACCENT_THEME, theme);
    }
    applyAccentThemeToDom(theme);
  }

  setCurrency(curr: PrimaryCurrency) {
    this.currency = curr;
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.PRIMARY_CURRENCY, curr);
    }
  }

  setUsdRate(rate: number) {
    if (Number.isNaN(rate) || rate <= 0) return;
    this.usdRate = rate;
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.USD_EXCHANGE_RATE, String(rate));
    }
  }

  toggleHideNominal() {
    this.hideNominal = !this.hideNominal;
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.HIDE_NOMINAL, String(this.hideNominal));
    }
  }

  async fetchLiveRate(notify = false) {
    this.loadingRate = true;
    try {
      const { data } = await api.get<{ rate: number }>("/currency/rate?from=USD&to=IDR");
      if (data.rate > 0) {
        const rounded = Math.round(data.rate);
        this.setUsdRate(rounded);
        if (notify) {
          toast.success(`Exchange rate updated: 1 USD = Rp ${rounded.toLocaleString("en-US")}`);
        }
      }
    } catch {
      if (notify) {
        toast.error("Failed to fetch latest exchange rate");
      }
    } finally {
      this.loadingRate = false;
    }
  }
}

export const settingsStore = new SettingsStore();
