export type ThemeId =
  | "lime"
  | "obsidian-gold"
  | "wine-red"
  | "forest"
  | "orange-milk"
  | "royal-blue";

export type ThemeMode = "dark" | "light";

export interface ThemeCssVars {
  "--bg-canvas": string;
  "--bg-surface": string;
  "--bg-elevated": string;
  "--bg-hover": string;
  "--border-hairline": string;
  "--border-strong": string;
  "--text-primary": string;
  "--text-secondary": string;
  "--text-muted": string;
  "--text-inverse": string;
  "--accent": string;
  "--accent-ink": string;
  "--accent-text": string;
  "--accent-subtle": string;
  "--positive": string;
  "--positive-subtle": string;
  "--danger": string;
  "--danger-ink": string;
  "--danger-subtle": string;
  "--warning": string;
  "--warning-subtle": string;
  "--chart-blue": string;
  "--chart-purple": string;
  "--chart-red": string;
  "--chart-lime": string;
  "--chart-white": string;
  "--chart-others": string;
  "--shadow-nav": string;
  "--shadow-floating": string;
}

export interface ThemeChartTokens {
  lineColor: string;
  lineFill: string;
  barPrimary: string;
  barMuted: string;
  tooltipBg: string;
  tooltipBorder: string;
  tooltipTitle: string;
  tooltipBody: string;
  tickColor: string;
  gridColor: string;
  axisBorder: string;
  othersSlice: string;
  donutPrimary: string;
}

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  mode: ThemeMode;
  background: string;
  secondary: string;
  vars: ThemeCssVars;
  chart: ThemeChartTokens;
}

export interface StoredThemePayload {
  themeId: ThemeId;
  mode: ThemeMode;
  vars: ThemeCssVars;
}

export const THEME_STORAGE_KEYS = {
  THEME_ID: "ledger_theme_id",
  THEME_VARS: "ledger_theme_vars",
  LEGACY_ACCENT: "ledger_accent_theme",
} as const;

export const DEFAULT_THEME_ID: ThemeId = "lime";

const DARK_STATUS = {
  "--positive": "#4ade80",
  "--positive-subtle": "rgba(74, 222, 128, 0.14)",
  "--danger": "#f87171",
  "--danger-ink": "#161616",
  "--danger-subtle": "rgba(248, 113, 113, 0.14)",
  "--warning": "#fbbf24",
  "--warning-subtle": "rgba(251, 191, 36, 0.14)",
  "--chart-blue": "#38bdf8",
  "--chart-purple": "#a78bfa",
  "--chart-red": "#f87171",
  "--chart-white": "#f4f6f5",
  "--shadow-nav": "0 10px 28px rgba(0, 0, 0, 0.55)",
  "--shadow-floating": "0 8px 20px rgba(0, 0, 0, 0.50)",
} as const;

const LIGHT_STATUS = {
  "--positive": "#15803d",
  "--positive-subtle": "rgba(21, 128, 61, 0.12)",
  "--danger": "#dc2626",
  "--danger-ink": "#ffffff",
  "--danger-subtle": "rgba(220, 38, 38, 0.12)",
  "--warning": "#b45309",
  "--warning-subtle": "rgba(180, 83, 9, 0.12)",
  "--chart-blue": "#0284c7",
  "--chart-purple": "#7c3aed",
  "--chart-red": "#dc2626",
  "--chart-white": "#475569",
  "--shadow-nav": "0 10px 28px rgba(15, 23, 42, 0.14)",
  "--shadow-floating": "0 8px 18px rgba(15, 23, 42, 0.18)",
} as const;

export const COLOR_THEMES: Record<ThemeId, ThemeDefinition> = {
  lime: {
    id: "lime",
    name: "Lime",
    mode: "dark",
    background: "#0A0A0A",
    secondary: "#89E900",
    vars: {
      "--bg-canvas": "#0A0A0A",
      "--bg-surface": "#121212",
      "--bg-elevated": "#1a1a1a",
      "--bg-hover": "#222222",
      "--border-hairline": "#222222",
      "--border-strong": "rgba(255, 255, 255, 0.14)",
      "--text-primary": "#f5f6f5",
      "--text-secondary": "#9a9f9e",
      "--text-muted": "#636867",
      "--text-inverse": "#0a0a0a",
      "--accent": "#89E900",
      "--accent-ink": "#0a0a0a",
      "--accent-text": "#89E900",
      "--accent-subtle": "rgba(137, 233, 0, 0.14)",
      ...DARK_STATUS,
      "--chart-lime": "#89E900",
      "--chart-others": "#e5e7eb",
    },
    chart: {
      lineColor: "#89E900",
      lineFill: "rgba(137, 233, 0, 0.12)",
      barPrimary: "#89E900",
      barMuted: "#262626",
      tooltipBg: "#141414",
      tooltipBorder: "rgba(255, 255, 255, 0.14)",
      tooltipTitle: "#f5f6f5",
      tooltipBody: "#9a9f9e",
      tickColor: "#737877",
      gridColor: "rgba(255, 255, 255, 0.06)",
      axisBorder: "#222222",
      othersSlice: "#e5e7eb",
      donutPrimary: "#89E900",
    },
  },
  "obsidian-gold": {
    id: "obsidian-gold",
    name: "Obsidian-Gold",
    mode: "dark",
    background: "#0B0A08",
    secondary: "#F5B700",
    vars: {
      "--bg-canvas": "#0B0A08",
      "--bg-surface": "#14120f",
      "--bg-elevated": "#1c1915",
      "--bg-hover": "#25211b",
      "--border-hairline": "#26221c",
      "--border-strong": "rgba(255, 244, 214, 0.16)",
      "--text-primary": "#faf7f0",
      "--text-secondary": "#aca69b",
      "--text-muted": "#726c62",
      "--text-inverse": "#0b0a08",
      "--accent": "#F5B700",
      "--accent-ink": "#0b0a08",
      "--accent-text": "#F5B700",
      "--accent-subtle": "rgba(245, 183, 0, 0.15)",
      ...DARK_STATUS,
      "--chart-lime": "#F5B700",
      "--chart-others": "#e5e0d5",
    },
    chart: {
      lineColor: "#F5B700",
      lineFill: "rgba(245, 183, 0, 0.13)",
      barPrimary: "#F5B700",
      barMuted: "#2c2720",
      tooltipBg: "#14120f",
      tooltipBorder: "rgba(255, 244, 214, 0.16)",
      tooltipTitle: "#faf7f0",
      tooltipBody: "#aca69b",
      tickColor: "#7d776c",
      gridColor: "rgba(255, 244, 214, 0.06)",
      axisBorder: "#26221c",
      othersSlice: "#e5e0d5",
      donutPrimary: "#F5B700",
    },
  },
  "wine-red": {
    id: "wine-red",
    name: "Wine-Red",
    mode: "light",
    background: "#F5EBD0",
    secondary: "#7F011F",
    vars: {
      "--bg-canvas": "#F5EBD0",
      "--bg-surface": "#faf4e4",
      "--bg-elevated": "#ede0be",
      "--bg-hover": "#e4d4aa",
      "--border-hairline": "#dbcca8",
      "--border-strong": "rgba(127, 1, 31, 0.22)",
      "--text-primary": "#2b1419",
      "--text-secondary": "#5f454a",
      "--text-muted": "#7e6760",
      "--text-inverse": "#faf4e4",
      "--accent": "#7F011F",
      "--accent-ink": "#faf4e4",
      "--accent-text": "#7F011F",
      "--accent-subtle": "rgba(127, 1, 31, 0.11)",
      ...LIGHT_STATUS,
      "--chart-lime": "#7F011F",
      "--chart-others": "#786b65",
    },
    chart: {
      lineColor: "#7F011F",
      lineFill: "rgba(127, 1, 31, 0.12)",
      barPrimary: "#7F011F",
      barMuted: "#d5c49b",
      tooltipBg: "#faf4e4",
      tooltipBorder: "rgba(127, 1, 31, 0.22)",
      tooltipTitle: "#2b1419",
      tooltipBody: "#5f454a",
      tickColor: "#6f5852",
      gridColor: "rgba(127, 1, 31, 0.09)",
      axisBorder: "#dbcca8",
      othersSlice: "#786b65",
      donutPrimary: "#7F011F",
    },
  },
  forest: {
    id: "forest",
    name: "Forest",
    mode: "light",
    background: "#E0FFC3",
    secondary: "#064734",
    vars: {
      "--bg-canvas": "#E0FFC3",
      "--bg-surface": "#eeffdc",
      "--bg-elevated": "#d0f4ad",
      "--bg-hover": "#c1ea99",
      "--border-hairline": "#b6e092",
      "--border-strong": "rgba(6, 71, 52, 0.24)",
      "--text-primary": "#062b20",
      "--text-secondary": "#275143",
      "--text-muted": "#446c5e",
      "--text-inverse": "#eeffdc",
      "--accent": "#064734",
      "--accent-ink": "#eeffdc",
      "--accent-text": "#064734",
      "--accent-subtle": "rgba(6, 71, 52, 0.12)",
      ...LIGHT_STATUS,
      "--chart-lime": "#064734",
      "--chart-others": "#4b6b5e",
    },
    chart: {
      lineColor: "#064734",
      lineFill: "rgba(6, 71, 52, 0.13)",
      barPrimary: "#064734",
      barMuted: "#a9d687",
      tooltipBg: "#eeffdc",
      tooltipBorder: "rgba(6, 71, 52, 0.24)",
      tooltipTitle: "#062b20",
      tooltipBody: "#275143",
      tickColor: "#356051",
      gridColor: "rgba(6, 71, 52, 0.10)",
      axisBorder: "#b6e092",
      othersSlice: "#4b6b5e",
      donutPrimary: "#064734",
    },
  },
  "orange-milk": {
    id: "orange-milk",
    name: "Orange-Milk",
    mode: "light",
    background: "#FDFDF1",
    secondary: "#EC5E27",
    vars: {
      "--bg-canvas": "#FDFDF1",
      "--bg-surface": "#ffffff",
      "--bg-elevated": "#f4f3e1",
      "--bg-hover": "#ebe9d2",
      "--border-hairline": "#e4e2ca",
      "--border-strong": "rgba(36, 27, 20, 0.18)",
      "--text-primary": "#241b14",
      "--text-secondary": "#5c4f45",
      "--text-muted": "#817367",
      "--text-inverse": "#fdfdf1",
      "--accent": "#EC5E27",
      "--accent-ink": "#ffffff",
      "--accent-text": "#c94714",
      "--accent-subtle": "rgba(236, 94, 39, 0.12)",
      ...LIGHT_STATUS,
      "--chart-lime": "#EC5E27",
      "--chart-others": "#78716c",
    },
    chart: {
      lineColor: "#EC5E27",
      lineFill: "rgba(236, 94, 39, 0.14)",
      barPrimary: "#EC5E27",
      barMuted: "#dddac0",
      tooltipBg: "#ffffff",
      tooltipBorder: "rgba(36, 27, 20, 0.18)",
      tooltipTitle: "#241b14",
      tooltipBody: "#5c4f45",
      tickColor: "#75675b",
      gridColor: "rgba(36, 27, 20, 0.08)",
      axisBorder: "#e4e2ca",
      othersSlice: "#78716c",
      donutPrimary: "#EC5E27",
    },
  },
  "royal-blue": {
    id: "royal-blue",
    name: "Royal-Blue",
    mode: "light",
    background: "#F4F8FF",
    secondary: "#014BAA",
    vars: {
      "--bg-canvas": "#F4F8FF",
      "--bg-surface": "#ffffff",
      "--bg-elevated": "#e8f0fc",
      "--bg-hover": "#dce8fa",
      "--border-hairline": "#d6e2f5",
      "--border-strong": "rgba(1, 75, 170, 0.22)",
      "--text-primary": "#0b1c36",
      "--text-secondary": "#3b506e",
      "--text-muted": "#647999",
      "--text-inverse": "#f4f8ff",
      "--accent": "#014BAA",
      "--accent-ink": "#ffffff",
      "--accent-text": "#014BAA",
      "--accent-subtle": "rgba(1, 75, 170, 0.10)",
      ...LIGHT_STATUS,
      "--chart-lime": "#014BAA",
      "--chart-others": "#64748b",
    },
    chart: {
      lineColor: "#014BAA",
      lineFill: "rgba(1, 75, 170, 0.12)",
      barPrimary: "#014BAA",
      barMuted: "#bdd2f2",
      tooltipBg: "#ffffff",
      tooltipBorder: "rgba(1, 75, 170, 0.22)",
      tooltipTitle: "#0b1c36",
      tooltipBody: "#3b506e",
      tickColor: "#556b8a",
      gridColor: "rgba(1, 75, 170, 0.08)",
      axisBorder: "#d6e2f5",
      othersSlice: "#64748b",
      donutPrimary: "#014BAA",
    },
  },
};

export const THEME_LIST: ThemeDefinition[] = [
  COLOR_THEMES.lime,
  COLOR_THEMES["obsidian-gold"],
  COLOR_THEMES["wine-red"],
  COLOR_THEMES.forest,
  COLOR_THEMES["orange-milk"],
  COLOR_THEMES["royal-blue"],
];

export function isThemeId(value: string | null | undefined): value is ThemeId {
  return typeof value === "string" && value in COLOR_THEMES;
}

export function buildStoredThemePayload(theme: ThemeDefinition): StoredThemePayload {
  return {
    themeId: theme.id,
    mode: theme.mode,
    vars: theme.vars,
  };
}

export function applyThemePayloadToDom(payload: Pick<StoredThemePayload, "themeId" | "mode" | "vars">): void {
  if (typeof document === "undefined") return;
  const html = document.documentElement;
  const rootStyle = html.style;

  for (const [key, value] of Object.entries(payload.vars)) {
    rootStyle.setProperty(key, value);
  }

  rootStyle.colorScheme = payload.mode;
  html.dataset.theme = payload.themeId;
  html.dataset.themeMode = payload.mode;
  html.classList.toggle("dark", payload.mode === "dark");
  html.classList.toggle("light", payload.mode === "light");

  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta && payload.vars["--bg-surface"]) {
    themeMeta.setAttribute("content", payload.vars["--bg-surface"]);
  }
}

export function saveThemeToStorage(theme: ThemeDefinition): void {
  if (typeof window === "undefined") return;
  const payload = buildStoredThemePayload(theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEYS.THEME_ID, theme.id);
    localStorage.setItem(THEME_STORAGE_KEYS.THEME_VARS, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function readInitialThemeId(): ThemeId {
  if (typeof window === "undefined") return DEFAULT_THEME_ID;
  try {
    const savedId = localStorage.getItem(THEME_STORAGE_KEYS.THEME_ID);
    if (isThemeId(savedId)) return savedId;
    if (savedId === "persian-blue") return "obsidian-gold";

    const rawVars = localStorage.getItem(THEME_STORAGE_KEYS.THEME_VARS);
    if (rawVars) {
      const parsed = JSON.parse(rawVars) as Partial<StoredThemePayload>;
      if (isThemeId(parsed.themeId)) return parsed.themeId;
    }

    // Legacy fallback from old ledger_accent_theme
    const legacy = localStorage.getItem(THEME_STORAGE_KEYS.LEGACY_ACCENT);
    if (legacy === "blue") return "royal-blue";
    if (legacy === "purple") return "obsidian-gold";
  } catch {
    // Fallback to default
  }
  return DEFAULT_THEME_ID;
}
