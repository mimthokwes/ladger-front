// src/context/SettingsContext.tsx
import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

interface SettingsContextValue {
  hideNominal: boolean;
  setHideNominal: (val: boolean) => void;
  toggleHideNominal: () => void;
  maskValue: (value: string | number) => string;
}

const SETTINGS_STORAGE_KEY = "ledger_hide_nominal";

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [hideNominal, setHideNominalState] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SETTINGS_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });

  const setHideNominal = (val: boolean) => {
    setHideNominalState(val);
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, String(val));
      window.dispatchEvent(new Event("ledger_settings_change"));
    } catch (e) {
      console.error(e);
    }
  };

  const toggleHideNominal = () => {
    setHideNominal(!hideNominal);
  };

  useEffect(() => {
    const handleStorage = () => {
      try {
        setHideNominalState(localStorage.getItem(SETTINGS_STORAGE_KEY) === "true");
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
        hideNominal,
        setHideNominal,
        toggleHideNominal,
        maskValue,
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
