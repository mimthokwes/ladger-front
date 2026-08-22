// src/context/SettingsContext.tsx
import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import {
  type PrimaryCurrency,
  getPrimaryCurrency,
  setPrimaryCurrencyStorage,
  getUSDExchangeRate,
  setUSDExchangeRateStorage,
  DEFAULT_USD_IDR_RATE,
} from "@utils/format";

export type GlassIntensity = "subtle" | "balanced" | "deep";
export type AccentTheme = "amber" | "emerald" | "sapphire" | "ruby" | "violet";
export type NavAnimationType = "droplet" | "smooth" | "simple";
export type { PrimaryCurrency };

interface SettingsContextValue {
  // Primary Currency Preference
  primaryCurrency: PrimaryCurrency;
  setPrimaryCurrency: (val: PrimaryCurrency) => void;
  exchangeRateUSD: number;

  // Privacy
  hideNominal: boolean;
  setHideNominal: (val: boolean) => void;
  toggleHideNominal: () => void;
  maskValue: (value: string | number) => string;

  // Liquid Glass Customization
  liquidGlassEnabled: boolean;
  setLiquidGlassEnabled: (val: boolean) => void;
  toggleLiquidGlass: () => void;

  glassIntensity: GlassIntensity;
  setGlassIntensity: (val: GlassIntensity) => void;

  accentTheme: AccentTheme;
  setAccentTheme: (val: AccentTheme) => void;

  navAnimationType: NavAnimationType;
  setNavAnimationType: (val: NavAnimationType) => void;

  compactMode: boolean;
  setCompactMode: (val: boolean) => void;

  reducedMotion: boolean;
  setReducedMotion: (val: boolean) => void;

  resetToDefaults: () => void;
}

const STORAGE_KEYS = {
  HIDE_NOMINAL: "ledger_hide_nominal",
  PRIMARY_CURRENCY: "ledger_primary_currency",
  USD_EXCHANGE_RATE: "ledger_usd_exchange_rate",
  LIQUID_GLASS: "ledger_liquid_glass_enabled",
  GLASS_INTENSITY: "ledger_glass_intensity",
  ACCENT_THEME: "ledger_accent_theme",
  NAV_ANIMATION: "ledger_nav_animation",
  COMPACT_MODE: "ledger_compact_mode",
  REDUCED_MOTION: "ledger_reduced_motion",
};

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  // 0. Primary Currency State (Default: 'IDR')
  const [primaryCurrency, setPrimaryCurrencyState] = useState<PrimaryCurrency>(() => {
    return getPrimaryCurrency();
  });

  const [exchangeRateUSD, setExchangeRateUSDState] = useState<number>(() => {
    return getUSDExchangeRate();
  });

  // 1. Privacy State
  const [hideNominal, setHideNominalState] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.HIDE_NOMINAL) === "true";
    } catch {
      return false;
    }
  });

  // 2. Liquid Glass Mode (Default: true)
  const [liquidGlassEnabled, setLiquidGlassState] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.LIQUID_GLASS);
      return stored === null ? true : stored === "true";
    } catch {
      return true;
    }
  });

  // 3. Glass Intensity (Default: 'balanced')
  const [glassIntensity, setGlassIntensityState] = useState<GlassIntensity>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.GLASS_INTENSITY);
      return (stored as GlassIntensity) || "balanced";
    } catch {
      return "balanced";
    }
  });

  // 4. Accent Theme (Default: 'sapphire')
  const [accentTheme, setAccentThemeState] = useState<AccentTheme>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.ACCENT_THEME);
      return (stored as AccentTheme) || "sapphire";
    } catch {
      return "sapphire";
    }
  });

  // 5. Mobile Nav Animation (Default: 'droplet')
  const [navAnimationType, setNavAnimationState] = useState<NavAnimationType>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.NAV_ANIMATION);
      return (stored as NavAnimationType) || "droplet";
    } catch {
      return "droplet";
    }
  });

  // 6. Compact Mode (Default: false)
  const [compactMode, setCompactModeState] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.COMPACT_MODE) === "true";
    } catch {
      return false;
    }
  });

  // 7. Reduced Motion (Default: false)
  const [reducedMotion, setReducedMotionState] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.REDUCED_MOTION) === "true";
    } catch {
      return false;
    }
  });

  // Fetch / update live USD-IDR exchange rate on mount
  useEffect(() => {
    async function fetchRate() {
      try {
        const res = await fetch("https://api.binance.com/api/v3/ticker/price?symbol=USDTIDRT", {
          signal: AbortSignal.timeout(4000),
        });
        if (res.ok) {
          const data = await res.json();
          const rate = parseFloat(data.price);
          if (rate && rate > 10000 && rate < 30000) {
            setExchangeRateUSDState(rate);
            setUSDExchangeRateStorage(rate);
          }
        }
      } catch {
        // Fallback default
        if (!getUSDExchangeRate()) {
          setUSDExchangeRateStorage(DEFAULT_USD_IDR_RATE);
        }
      }
    }
    fetchRate();
  }, []);

  // Apply real-time DOM attributes on documentElement for instant CSS variable response
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-currency", primaryCurrency);
    root.setAttribute("data-glass", String(liquidGlassEnabled));
    root.setAttribute("data-glass-intensity", glassIntensity);
    root.setAttribute("data-accent", accentTheme);
    root.setAttribute("data-compact", String(compactMode));
    root.setAttribute("data-reduced-motion", String(reducedMotion));
  }, [primaryCurrency, liquidGlassEnabled, glassIntensity, accentTheme, compactMode, reducedMotion]);

  // Setters with storage sync
  const setPrimaryCurrency = (val: PrimaryCurrency) => {
    setPrimaryCurrencyState(val);
    setPrimaryCurrencyStorage(val);
  };

  const setHideNominal = (val: boolean) => {
    setHideNominalState(val);
    try {
      localStorage.setItem(STORAGE_KEYS.HIDE_NOMINAL, String(val));
      window.dispatchEvent(new Event("ledger_settings_change"));
    } catch (e) {
      console.error(e);
    }
  };

  const toggleHideNominal = () => setHideNominal(!hideNominal);

  const setLiquidGlassEnabled = (val: boolean) => {
    setLiquidGlassState(val);
    try {
      localStorage.setItem(STORAGE_KEYS.LIQUID_GLASS, String(val));
      window.dispatchEvent(new Event("ledger_settings_change"));
    } catch (e) {
      console.error(e);
    }
  };

  const toggleLiquidGlass = () => setLiquidGlassEnabled(!liquidGlassEnabled);

  const setGlassIntensity = (val: GlassIntensity) => {
    setGlassIntensityState(val);
    try {
      localStorage.setItem(STORAGE_KEYS.GLASS_INTENSITY, val);
      window.dispatchEvent(new Event("ledger_settings_change"));
    } catch (e) {
      console.error(e);
    }
  };

  const setAccentTheme = (val: AccentTheme) => {
    setAccentThemeState(val);
    try {
      localStorage.setItem(STORAGE_KEYS.ACCENT_THEME, val);
      window.dispatchEvent(new Event("ledger_settings_change"));
    } catch (e) {
      console.error(e);
    }
  };

  const setNavAnimationType = (val: NavAnimationType) => {
    setNavAnimationState(val);
    try {
      localStorage.setItem(STORAGE_KEYS.NAV_ANIMATION, val);
      window.dispatchEvent(new Event("ledger_settings_change"));
    } catch (e) {
      console.error(e);
    }
  };

  const setCompactMode = (val: boolean) => {
    setCompactModeState(val);
    try {
      localStorage.setItem(STORAGE_KEYS.COMPACT_MODE, String(val));
      window.dispatchEvent(new Event("ledger_settings_change"));
    } catch (e) {
      console.error(e);
    }
  };

  const setReducedMotion = (val: boolean) => {
    setReducedMotionState(val);
    try {
      localStorage.setItem(STORAGE_KEYS.REDUCED_MOTION, String(val));
      window.dispatchEvent(new Event("ledger_settings_change"));
    } catch (e) {
      console.error(e);
    }
  };

  const resetToDefaults = () => {
    setPrimaryCurrency("IDR");
    setLiquidGlassEnabled(true);
    setGlassIntensity("balanced");
    setAccentTheme("sapphire");
    setNavAnimationType("droplet");
    setCompactMode(false);
    setReducedMotion(false);
    setHideNominal(false);
  };

  useEffect(() => {
    const handleStorage = () => {
      try {
        setPrimaryCurrencyState(getPrimaryCurrency());
        setExchangeRateUSDState(getUSDExchangeRate());
        setHideNominalState(localStorage.getItem(STORAGE_KEYS.HIDE_NOMINAL) === "true");
        const glassVal = localStorage.getItem(STORAGE_KEYS.LIQUID_GLASS);
        setLiquidGlassState(glassVal === null ? true : glassVal === "true");
        setGlassIntensityState((localStorage.getItem(STORAGE_KEYS.GLASS_INTENSITY) as GlassIntensity) || "balanced");
        setAccentThemeState((localStorage.getItem(STORAGE_KEYS.ACCENT_THEME) as AccentTheme) || "sapphire");
        setNavAnimationState((localStorage.getItem(STORAGE_KEYS.NAV_ANIMATION) as NavAnimationType) || "droplet");
        setCompactModeState(localStorage.getItem(STORAGE_KEYS.COMPACT_MODE) === "true");
        setReducedMotionState(localStorage.getItem(STORAGE_KEYS.REDUCED_MOTION) === "true");
      } catch {
        // ignore
      }
    };
    window.addEventListener("storage", handleStorage);
    window.addEventListener("ledger_settings_change", handleStorage);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("ledger_settings_change", handleStorage);
    };
  }, []);

  const maskValue = (value: string | number): string => {
    if (!hideNominal) return String(value);
    return "****";
  };

  return (
    <SettingsContext.Provider
      value={{
        primaryCurrency,
        setPrimaryCurrency,
        exchangeRateUSD,
        hideNominal,
        setHideNominal,
        toggleHideNominal,
        maskValue,
        liquidGlassEnabled,
        setLiquidGlassEnabled,
        toggleLiquidGlass,
        glassIntensity,
        setGlassIntensity,
        accentTheme,
        setAccentTheme,
        navAnimationType,
        setNavAnimationType,
        compactMode,
        setCompactMode,
        reducedMotion,
        setReducedMotion,
        resetToDefaults,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
}

