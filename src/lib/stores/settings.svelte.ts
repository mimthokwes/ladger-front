import { api } from "$lib/api";
import { toast } from "$lib/stores/toast.svelte";

export type PrimaryCurrency = "IDR" | "USD";

const STORAGE_KEYS = {
  HIDE_NOMINAL: "ledger_hide_nominal",
  PRIMARY_CURRENCY: "ledger_primary_currency",
  USD_EXCHANGE_RATE: "ledger_usd_exchange_rate",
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

class SettingsStore {
  currency = $state<PrimaryCurrency>(readInitialCurrency());
  usdRate = $state<number>(readInitialRate());
  hideNominal = $state<boolean>(readInitialHidden());
  loadingRate = $state<boolean>(false);

  get currencySymbol(): string {
    return this.currency === "USD" ? "$" : "Rp";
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
          toast.success(`Kurs diperbarui: 1 USD = Rp ${rounded.toLocaleString("id-ID")}`);
        }
      }
    } catch {
      if (notify) {
        toast.error("Gagal mengambil kurs terbaru");
      }
    } finally {
      this.loadingRate = false;
    }
  }
}

export const settingsStore = new SettingsStore();
