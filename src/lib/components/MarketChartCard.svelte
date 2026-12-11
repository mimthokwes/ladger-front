<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import { derived as derivedStore, writable } from "svelte/store";
  import { createQuery } from "@tanstack/svelte-query";
  import {
    createChart,
    CandlestickSeries,
    AreaSeries,
    HistogramSeries,
    createSeriesMarkers,
    ColorType,
    CrosshairMode,
    LineStyle,
    type IChartApi,
    type ISeriesApi,
    type ISeriesMarkersPluginApi,
    type UTCTimestamp,
    type SeriesMarker,
    type Time,
  } from "lightweight-charts";
  import { api } from "$lib/api";
  import { extractErrorMessage } from "$lib/errors";
  import { settingsStore } from "$lib/stores/settings.svelte";
  import {
    CandlestickChart,
    TrendingUp,
    RefreshCw,
    Search,
    X,
    Plus,
    Check,
    AlertCircle,
  } from "lucide-svelte";

  export interface ChartInstrument {
    id: number;
    symbol: string;
    name: string;
    type: string;
  }

  export interface LedgerMarkerTx {
    id: number;
    type: "buy" | "sell";
    quantity: string;
    price: string;
    transactionDate: string;
  }

  interface OhlcvCandle {
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
  }

  interface MarketChartData {
    symbol: string;
    resolvedSymbol: string;
    assetType: string;
    exchange: string;
    currency: string;
    range: string;
    interval: string;
    source: string;
    latestPrice: number;
    change: number;
    changePercent: number;
    periodHigh: number;
    periodLow: number;
    candles: OhlcvCandle[];
    fetchedAt: string;
  }

  interface SearchSuggestion {
    symbol: string;
    name: string;
    type: "crypto" | "stock";
    badge: string;
  }

  type ChartInterval = "1m" | "5m" | "15m" | "30m" | "1h" | "4h" | "1d" | "1w" | "1mo";
  type ChartMode = "candle" | "area";

  interface IntervalMeta {
    value: ChartInterval;
    label: string;
    description: string;
  }

  const DEFAULT_INTERVALS: IntervalMeta[] = [
    { value: "1h", label: "1h", description: "1 jam" },
    { value: "4h", label: "4h", description: "4 jam" },
    { value: "1d", label: "1D", description: "1 hari" },
    { value: "1mo", label: "1M", description: "1 bulan" },
  ];

  const EXTRA_INTERVALS: IntervalMeta[] = [
    { value: "1m", label: "1m", description: "1 menit" },
    { value: "5m", label: "5m", description: "5 menit" },
    { value: "15m", label: "15m", description: "15 menit" },
    { value: "30m", label: "30m", description: "30 menit" },
    { value: "1w", label: "1W", description: "1 minggu" },
  ];

  const ALL_INTERVALS: IntervalMeta[] = [...EXTRA_INTERVALS, ...DEFAULT_INTERVALS];
  const INTERVAL_LABEL_MAP = new Map<string, string>(
    ALL_INTERVALS.map((item) => [item.value, item.label])
  );
  const EXTRA_INTERVAL_STORAGE_KEY = "ledger_chart_extra_intervals";

  function readSavedExtraIntervals(): ChartInterval[] {
    if (typeof window === "undefined") return [];
    try {
      const raw = JSON.parse(localStorage.getItem(EXTRA_INTERVAL_STORAGE_KEY) ?? "[]");
      if (!Array.isArray(raw)) return [];
      const allowed = new Set<string>(EXTRA_INTERVALS.map((e) => e.value));
      return raw.filter((v): v is ChartInterval => typeof v === "string" && allowed.has(v));
    } catch {
      return [];
    }
  }

  interface Props {
    instruments?: ChartInstrument[];
    selectedInstrument?: ChartInstrument | null;
    transactions?: LedgerMarkerTx[];
    onSelectInstrument?: (inst: ChartInstrument) => void;
    onAddInstrument?: (asset: { symbol: string; name: string; type: "crypto" | "stock" }) => void;
  }

  let {
    instruments = [],
    selectedInstrument = null,
    transactions = [],
    onSelectInstrument,
    onAddInstrument,
  }: Props = $props();

  // Active asset on chart; follows portfolio selection or external search
  let activeAsset = $state<{ symbol: string; name: string; type: "crypto" | "stock" } | null>(null);
  let lastSyncedInstKey = $state<string | null>(null);
  let interval = $state<ChartInterval>("1d");
  let addedExtraIntervals = $state<ChartInterval[]>(readSavedExtraIntervals());
  let intervalMenuOpen = $state<boolean>(false);
  let intervalMenuEl = $state<HTMLDivElement | null>(null);
  let chartMode = $state<ChartMode>("candle");
  let showMarkers = $state<boolean>(true);

  const visibleIntervals = $derived.by((): IntervalMeta[] => {
    const extras = EXTRA_INTERVALS.filter((item) => addedExtraIntervals.includes(item.value));
    return [...DEFAULT_INTERVALS, ...extras];
  });

  function persistExtraIntervals(next: ChartInterval[]) {
    addedExtraIntervals = next;
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(EXTRA_INTERVAL_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
    }
  }

  function toggleExtraInterval(iv: ChartInterval) {
    if (addedExtraIntervals.includes(iv)) {
      const next = addedExtraIntervals.filter((v) => v !== iv);
      persistExtraIntervals(next);
      if (interval === iv) {
        interval = "1d";
        hoveredCandle = null;
      }
    } else {
      persistExtraIntervals([...addedExtraIntervals, iv]);
      interval = iv;
      hoveredCandle = null;
      intervalMenuOpen = false;
    }
  }

  function formatIntervalLabel(raw: string): string {
    return INTERVAL_LABEL_MAP.get(raw) ?? raw;
  }

  function normalizeAssetType(rawType: string): "crypto" | "stock" {
    return rawType.toLowerCase() === "crypto" ? "crypto" : "stock";
  }

  // Sync automatically whenever selectedInstrument changes or portfolio initially loads
  $effect(() => {
    const target = selectedInstrument ?? (instruments.length > 0 ? instruments[0] : null);
    if (!target) return;
    const key = `${target.id}:${target.symbol.toUpperCase()}`;
    if (key !== lastSyncedInstKey) {
      lastSyncedInstKey = key;
      activeAsset = {
        symbol: target.symbol.toUpperCase(),
        name: target.name,
        type: normalizeAssetType(target.type),
      };
      hoveredCandle = null;
    }
  });

  const isViewingSelectedPortfolioAsset = $derived(
    selectedInstrument !== null &&
      activeAsset !== null &&
      selectedInstrument.symbol.toUpperCase() === activeAsset.symbol.toUpperCase()
  );

  const isAlreadyInPortfolio = $derived(
    activeAsset !== null &&
      instruments.some((i) => i.symbol.toUpperCase() === activeAsset!.symbol.toUpperCase())
  );

  // Reactive store driving TanStack Query (interval-only, always ALL history)
  const queryParamsStore = writable<{
    symbol: string | null;
    type: "crypto" | "stock";
    interval: ChartInterval;
  }>({
    symbol: null,
    type: "stock",
    interval: "1d",
  });

  $effect(() => {
    queryParamsStore.set({
      symbol: activeAsset?.symbol ?? null,
      type: activeAsset?.type ?? "stock",
      interval,
    });
  });

  const chartQ = createQuery(
    derivedStore(queryParamsStore, ($p) => ({
      queryKey: ["currency", "chart", "all", $p.type, $p.symbol, $p.interval],
      enabled: $p.symbol !== null,
      staleTime:
        $p.interval === "1m" || $p.interval === "5m"
          ? 20_000
          : $p.interval === "15m" || $p.interval === "30m"
            ? 45_000
            : 120_000,
      retry: 1,
      queryFn: async () => {
        const params = new URLSearchParams({
          type: $p.type,
          interval: $p.interval,
        });
        const res = await api.get<{ chart: MarketChartData }>(
          `/currency/chart/${encodeURIComponent($p.symbol!)}?${params.toString()}`
        );
        return res.data.chart;
      },
    }))
  );

  const chartData = $derived($chartQ.data ?? null);
  const candles = $derived(chartData?.candles ?? []);

  const isIntradayInterval = $derived(
    ["1m", "5m", "15m", "30m", "1h", "4h"].includes(chartData?.interval ?? interval)
  );

  // Crosshair hovered candle readout (falls back to latest candle)
  let hoveredCandle = $state<OhlcvCandle | null>(null);
  const displayCandle = $derived(
    hoveredCandle ?? (candles.length > 0 ? candles[candles.length - 1] : null)
  );

  // Market Search state (allows checking any Binance crypto, IDX stock, or US stock)
  let searchQuery = $state("");
  let searchSuggestions = $state<SearchSuggestion[]>([]);
  let searchLoading = $state(false);
  let searchOpen = $state(false);
  let activeSuggestionIdx = $state(-1);
  let searchTimer: ReturnType<typeof setTimeout> | null = null;
  let cryptoSymbolsCache = $state<Array<{ symbol: string; name: string }> | null>(null);
  let searchWrapperEl = $state<HTMLDivElement | null>(null);

  async function runMarketSearch(q: string) {
    const trimmed = q.trim();
    if (trimmed.length < 2) {
      searchSuggestions = [];
      searchOpen = false;
      return;
    }

    searchLoading = true;
    searchOpen = true;
    try {
      if (!cryptoSymbolsCache) {
        const res = await api
          .get<{ symbols: Array<{ symbol: string; name: string }> }>("/currency/crypto/symbols")
          .catch(() => null);
        cryptoSymbolsCache = res?.data.symbols ?? [];
      }

      const lower = trimmed.toLowerCase();
      const cryptoHits: SearchSuggestion[] = (cryptoSymbolsCache ?? [])
        .filter(
          (c) => c.symbol.toLowerCase().includes(lower) || c.name.toLowerCase().includes(lower)
        )
        .slice(0, 4)
        .map((c) => ({
          symbol: c.symbol.toUpperCase(),
          name: c.name,
          type: "crypto",
          badge: "Binance / Crypto",
        }));

      const stockRes = await api
        .get<{ matches: Array<{ symbol: string; name: string; exchange: string }> }>(
          `/currency/stock/search?q=${encodeURIComponent(trimmed)}`
        )
        .catch(() => null);

      const stockHits: SearchSuggestion[] = (stockRes?.data.matches ?? [])
        .slice(0, 6)
        .map((s) => ({
          symbol: s.symbol.toUpperCase(),
          name: s.name,
          type: "stock",
          badge: s.symbol.toUpperCase().endsWith(".JK")
            ? "IDX"
            : s.exchange || "Stock",
        }));

      searchSuggestions = [...cryptoHits, ...stockHits];
      activeSuggestionIdx = searchSuggestions.length > 0 ? 0 : -1;
    } finally {
      searchLoading = false;
    }
  }

  function handleSearchInput(val: string) {
    searchQuery = val;
    activeSuggestionIdx = -1;
    if (searchTimer) clearTimeout(searchTimer);
    if (val.trim().length < 2) {
      searchSuggestions = [];
      searchOpen = false;
      return;
    }
    searchTimer = setTimeout(() => {
      runMarketSearch(val);
    }, 280);
  }

  function pickExternalAsset(asset: { symbol: string; name: string; type: "crypto" | "stock" }) {
    const symUpper = asset.symbol.toUpperCase();
    const matchedPortfolio = instruments.find((i) => i.symbol.toUpperCase() === symUpper);
    if (matchedPortfolio && onSelectInstrument) {
      onSelectInstrument(matchedPortfolio);
    }
    activeAsset = {
      symbol: symUpper,
      name: matchedPortfolio?.name ?? asset.name,
      type: matchedPortfolio ? normalizeAssetType(matchedPortfolio.type) : asset.type,
    };
    hoveredCandle = null;
    searchQuery = "";
    searchSuggestions = [];
    searchOpen = false;
    activeSuggestionIdx = -1;
  }

  function pickPortfolioInstrument(inst: ChartInstrument) {
    lastSyncedInstKey = `${inst.id}:${inst.symbol.toUpperCase()}`;
    activeAsset = {
      symbol: inst.symbol.toUpperCase(),
      name: inst.name,
      type: normalizeAssetType(inst.type),
    };
    hoveredCandle = null;
    onSelectInstrument?.(inst);
  }

  function handleSearchKeydown(e: KeyboardEvent) {
    if (!searchOpen && e.key !== "Enter") return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (searchSuggestions.length > 0) {
        activeSuggestionIdx = (activeSuggestionIdx + 1) % searchSuggestions.length;
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (searchSuggestions.length > 0) {
        activeSuggestionIdx =
          activeSuggestionIdx <= 0 ? searchSuggestions.length - 1 : activeSuggestionIdx - 1;
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeSuggestionIdx >= 0 && activeSuggestionIdx < searchSuggestions.length) {
        const picked = searchSuggestions[activeSuggestionIdx];
        pickExternalAsset(picked);
      } else if (searchQuery.trim().length >= 2) {
        const raw = searchQuery.trim().toUpperCase();
        const isKnownCrypto =
          raw.endsWith("USDT") ||
          raw.endsWith("-USD") ||
          (cryptoSymbolsCache ?? []).some((c) => c.symbol.toUpperCase() === raw);
        const inferredType: "crypto" | "stock" = isKnownCrypto ? "crypto" : "stock";
        pickExternalAsset({ symbol: raw, name: raw, type: inferredType });
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      searchOpen = false;
      activeSuggestionIdx = -1;
    }
  }

  function handleDocumentClick(e: MouseEvent) {
    const target = e.target as Node;
    if (searchWrapperEl && !searchWrapperEl.contains(target)) {
      searchOpen = false;
    }
    if (intervalMenuEl && !intervalMenuEl.contains(target)) {
      intervalMenuOpen = false;
    }
  }

  function handleDocumentKeydown(e: KeyboardEvent) {
    if (e.key === "Escape" && intervalMenuOpen) {
      intervalMenuOpen = false;
    }
  }

  // Formatting helpers for public market prices
  function formatMarketPrice(value: number | null | undefined, currencyCode = "USD"): string {
    if (value === null || value === undefined || !Number.isFinite(value)) return "-";
    const curr = currencyCode.toUpperCase();
    const isIdr = curr === "IDR";
    const abs = Math.abs(value);
    const maxFrac = isIdr ? 0 : abs < 1 ? 5 : abs < 10 ? 3 : 2;
    const minFrac = isIdr ? 0 : abs < 1 ? 4 : 2;
    try {
      return new Intl.NumberFormat(isIdr ? "id-ID" : "en-US", {
        style: "currency",
        currency: curr,
        minimumFractionDigits: minFrac,
        maximumFractionDigits: maxFrac,
      }).format(value);
    } catch {
      return `${curr} ${value.toFixed(maxFrac)}`;
    }
  }

  function formatCompactVolume(vol: number | null | undefined): string {
    if (vol === null || vol === undefined || !Number.isFinite(vol) || vol <= 0) return "-";
    return new Intl.NumberFormat("en-US", {
      notation: "compact",
      maximumFractionDigits: 2,
    }).format(vol);
  }

  function formatCandleTime(unixSecs: number, intraday: boolean): string {
    const d = new Date(unixSecs * 1000);
    if (intraday) {
      return new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }).format(d);
    }
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(d);
  }

  // Compute transaction markers mapped onto loaded candle timestamps
  const computedMarkers = $derived.by((): SeriesMarker<Time>[] => {
    if (!isViewingSelectedPortfolioAsset || transactions.length === 0 || candles.length === 0) {
      return [];
    }

    const firstTime = candles[0].time;
    const lastTime = candles[candles.length - 1].time;
    const positiveColor = settingsStore.activeTheme.vars["--positive"];
    const dangerColor = settingsStore.activeTheme.vars["--danger"];

    const matched: Array<{ time: number; marker: SeriesMarker<Time> }> = [];
    for (const tx of transactions) {
      const dateStr = tx.transactionDate.slice(0, 10);
      const parts = dateStr.split("-").map(Number);
      if (parts.length !== 3 || parts.some(Number.isNaN)) continue;
      const txTs = Math.floor(Date.UTC(parts[0], parts[1] - 1, parts[2]) / 1000);

      if (txTs < firstTime - 86400 * 32 || txTs > lastTime + 86400 * 32) continue;

      let closest = candles[0].time;
      let minDiff = Math.abs(closest - txTs);
      for (const c of candles) {
        const diff = Math.abs(c.time - txTs);
        if (diff < minDiff) {
          minDiff = diff;
          closest = c.time;
        }
      }

      const isBuy = tx.type === "buy";
      matched.push({
        time: closest,
        marker: {
          time: closest as UTCTimestamp,
          position: isBuy ? "belowBar" : "aboveBar",
          color: isBuy ? positiveColor : dangerColor,
          shape: isBuy ? "arrowUp" : "arrowDown",
          text: isBuy ? "B" : "S",
        },
      });
    }

    matched.sort((a, b) => a.time - b.time);
    return matched.map((m) => m.marker);
  });

  // Lightweight Charts lifecycle
  let chartContainer = $state<HTMLDivElement | null>(null);
  let chartInstance: IChartApi | null = null;
  let mainSeries: ISeriesApi<"Candlestick"> | ISeriesApi<"Area"> | null = null;
  let volumeSeries: ISeriesApi<"Histogram"> | null = null;
  let markersPlugin: ISeriesMarkersPluginApi<Time> | null = null;
  let resizeObserver: ResizeObserver | null = null;
  let candleByTime = new Map<number, OhlcvCandle>();

  function destroyChart() {
    if (markersPlugin) {
      markersPlugin.setMarkers([]);
      markersPlugin = null;
    }
    if (chartInstance) {
      chartInstance.remove();
      chartInstance = null;
    }
    mainSeries = null;
    volumeSeries = null;
  }

  function renderLightweightChart() {
    if (!chartContainer || candles.length === 0) {
      destroyChart();
      return;
    }

    destroyChart();

    const theme = settingsStore.activeTheme;
    const vars = theme.vars;
    const chartTokens = theme.chart;
    const positiveColor = vars["--positive"];
    const dangerColor = vars["--danger"];

    const width = chartContainer.clientWidth || 640;
    const height = chartContainer.clientHeight || 340;

    const chart = createChart(chartContainer, {
      width,
      height,
      layout: {
        background: { type: ColorType.Solid, color: vars["--bg-surface"] },
        textColor: chartTokens.tickColor,
        fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
        fontSize: 11,
        attributionLogo: false,
      },
      grid: {
        vertLines: { color: chartTokens.gridColor, style: LineStyle.Solid },
        horzLines: { color: chartTokens.gridColor, style: LineStyle.Solid },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: vars["--border-strong"],
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: vars["--bg-elevated"],
        },
        horzLine: {
          color: vars["--border-strong"],
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: vars["--bg-elevated"],
        },
      },
      rightPriceScale: {
        borderColor: chartTokens.axisBorder,
        scaleMargins: {
          top: 0.08,
          bottom: 0.22,
        },
      },
      timeScale: {
        borderColor: chartTokens.axisBorder,
        timeVisible: isIntradayInterval,
        secondsVisible: false,
        rightOffset: 4,
      },
      handleScroll: {
        mouseWheel: true,
        pressedMouseMove: true,
        horzTouchDrag: true,
        vertTouchDrag: false,
      },
      handleScale: {
        axisPressedMouseMove: true,
        mouseWheel: true,
        pinch: true,
      },
    });

    const currencyCode = chartData?.currency ?? "USD";
    const isIdr = currencyCode.toUpperCase() === "IDR";
    const latestPrice = chartData?.latestPrice ?? 1;
    const precision = isIdr ? 0 : latestPrice < 1 ? 5 : latestPrice < 10 ? 3 : 2;
    const minMove = isIdr ? 1 : Number((1 / Math.pow(10, precision)).toFixed(precision));

    if (chartMode === "candle") {
      const series = chart.addSeries(CandlestickSeries, {
        upColor: positiveColor,
        downColor: dangerColor,
        borderVisible: false,
        wickUpColor: positiveColor,
        wickDownColor: dangerColor,
        priceFormat: {
          type: "price",
          precision,
          minMove,
        },
      });
      series.setData(
        candles.map((c) => ({
          time: c.time as UTCTimestamp,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
        }))
      );
      mainSeries = series;
    } else {
      const isPositiveTrend = (chartData?.change ?? 0) >= 0;
      const areaLine = isPositiveTrend ? chartTokens.lineColor : dangerColor;
      const areaTop = isPositiveTrend ? chartTokens.lineFill : vars["--danger-subtle"];

      const series = chart.addSeries(AreaSeries, {
        lineColor: areaLine,
        topColor: areaTop,
        bottomColor: "rgba(0, 0, 0, 0)",
        lineWidth: 2,
        priceFormat: {
          type: "price",
          precision,
          minMove,
        },
      });
      series.setData(
        candles.map((c) => ({
          time: c.time as UTCTimestamp,
          value: c.close,
        }))
      );
      mainSeries = series;
    }

    const hasVolume = candles.some((c) => c.volume > 0);
    if (hasVolume) {
      const volSeries = chart.addSeries(HistogramSeries, {
        priceFormat: { type: "volume" },
        priceScaleId: "",
      });
      volSeries.priceScale().applyOptions({
        scaleMargins: {
          top: 0.84,
          bottom: 0,
        },
      });
      volSeries.setData(
        candles.map((c) => ({
          time: c.time as UTCTimestamp,
          value: c.volume,
          color:
            c.close >= c.open
              ? vars["--positive-subtle"]
              : vars["--danger-subtle"],
        }))
      );
      volumeSeries = volSeries;
    }

    if (mainSeries && showMarkers && computedMarkers.length > 0) {
      markersPlugin = createSeriesMarkers(mainSeries, computedMarkers);
    }

    candleByTime = new Map(candles.map((c) => [c.time, c]));

    chart.subscribeCrosshairMove((param) => {
      if (!param.time || typeof param.time !== "number") {
        hoveredCandle = null;
        return;
      }
      hoveredCandle = candleByTime.get(param.time) ?? null;
    });

    // Full history (ALL) is loaded; focus initial viewport on recent ~100 candles so user can pan/zoom freely
    if (candles.length > 100) {
      chart.timeScale().setVisibleLogicalRange({
        from: candles.length - 100,
        to: candles.length + 3,
      });
    } else {
      chart.timeScale().fitContent();
    }

    chartInstance = chart;
  }

  onMount(() => {
    document.addEventListener("click", handleDocumentClick);
    document.addEventListener("keydown", handleDocumentKeydown);
    resizeObserver = new ResizeObserver((entries) => {
      if (!chartInstance || entries.length === 0) return;
      const { width, height } = entries[0].contentRect;
      if (width > 0 && height > 0) {
        chartInstance.applyOptions({ width: Math.floor(width), height: Math.floor(height) });
      }
    });
    if (chartContainer) {
      resizeObserver.observe(chartContainer);
    }
  });

  $effect(() => {
    candles;
    chartMode;
    interval;
    isIntradayInterval;
    showMarkers;
    computedMarkers;
    settingsStore.activeTheme;
    if (chartContainer) {
      renderLightweightChart();
    }
  });

  $effect(() => {
    if (chartContainer && resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver.observe(chartContainer);
    }
  });

  onDestroy(() => {
    if (typeof document !== "undefined") {
      document.removeEventListener("click", handleDocumentClick);
      document.removeEventListener("keydown", handleDocumentKeydown);
    }
    if (searchTimer) clearTimeout(searchTimer);
    resizeObserver?.disconnect();
    destroyChart();
  });

  const convertedPriceHint = $derived.by(() => {
    if (!chartData) return null;
    const chartCurr = chartData.currency.toUpperCase();
    const userCurr = settingsStore.currency;
    if (chartCurr === userCurr) return null;
    const rate = settingsStore.usdRate;
    if (chartCurr === "USD" && userCurr === "IDR") {
      return formatMarketPrice(chartData.latestPrice * rate, "IDR");
    }
    if (chartCurr === "IDR" && userCurr === "USD") {
      return formatMarketPrice(chartData.latestPrice / rate, "USD");
    }
    return null;
  });

  const isPositiveChange = $derived((chartData?.change ?? 0) >= 0);

  function formatInstrumentTag(inst: ChartInstrument): string {
    const ty = inst.type.toLowerCase();
    if (ty === "crypto") return "Crypto";
    if (inst.symbol.toUpperCase().endsWith(".JK")) return "IDX";
    if (ty === "stock") return "Stock";
    return inst.type;
  }
</script>

<section
  aria-label="Live market price chart"
  class="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5"
>
  <!-- Top Bar: Portfolio Instruments Only + Global Ticker Search -->
  <div class="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-4 lg:flex-row lg:items-center lg:justify-between">
    <div class="min-w-0 flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
      {#if instruments.length === 0}
        <p class="text-xs text-[var(--text-muted)]">
          Belum ada aset di portofolio. Cari simbol di kolom pencarian untuk cek chart pasar.
        </p>
      {:else}
        {#each instruments as inst (inst.id)}
          {@const isActive =
            activeAsset !== null && activeAsset.symbol === inst.symbol.toUpperCase()}
          <button
            type="button"
            onclick={() => pickPortfolioInstrument(inst)}
            aria-pressed={isActive}
            class="min-h-[44px] sm:min-h-[32px] shrink-0 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs transition-colors {isActive
              ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
              : 'border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'}"
          >
            <span class="font-mono">{inst.symbol.toUpperCase()}</span>
            <span class="text-[10px] {isActive ? 'opacity-80' : 'text-[var(--text-muted)]'}">
              {formatInstrumentTag(inst)}
            </span>
          </button>
        {/each}
      {/if}
    </div>

    <!-- Search any Binance Crypto, IDX (.JK), or US Stock -->
    <div bind:this={searchWrapperEl} class="relative w-full lg:w-64 shrink-0">
      <label for="market-chart-search" class="sr-only">Cari simbol pasar (BTC, BBCA.JK, AAPL)</label>
      <div class="flex items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 transition-colors focus-within:border-[var(--accent)]">
        <Search size={14} strokeWidth={1.75} class="shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
        <input
          id="market-chart-search"
          type="text"
          value={searchQuery}
          oninput={(e) => handleSearchInput((e.currentTarget as HTMLInputElement).value)}
          onkeydown={handleSearchKeydown}
          onfocus={() => {
            if (searchSuggestions.length > 0) searchOpen = true;
          }}
          autocomplete="off"
          placeholder="Cari BTC, BBCA, AAPL, TSLA..."
          class="min-h-[40px] sm:min-h-[34px] w-full min-w-0 bg-transparent px-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
        />
        {#if searchQuery}
          <button
            type="button"
            onclick={() => {
              searchQuery = "";
              searchSuggestions = [];
              searchOpen = false;
            }}
            aria-label="Hapus pencarian"
            class="flex h-7 w-7 items-center justify-center rounded text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X size={13} strokeWidth={1.75} aria-hidden="true" />
          </button>
        {/if}
      </div>

      {#if searchOpen}
        <div
          role="listbox"
          aria-label="Hasil pencarian simbol pasar"
          class="absolute left-0 right-0 top-full z-40 mt-1.5 max-h-64 overflow-y-auto rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-xl divide-y divide-[var(--border-hairline)]"
        >
          {#if searchLoading}
            <p class="px-3 py-2.5 text-xs text-[var(--text-muted)]">Mencari simbol di Binance & pasar global...</p>
          {:else if searchSuggestions.length === 0}
            <p class="px-3 py-2.5 text-xs text-[var(--text-muted)]">
              Tidak ditemukan. Tekan Enter untuk mencoba simbol "{searchQuery.trim().toUpperCase()}".
            </p>
          {:else}
            {#each searchSuggestions as item, idx (`${item.type}:${item.symbol}`)}
              <button
                type="button"
                role="option"
                aria-selected={idx === activeSuggestionIdx}
                onclick={() => pickExternalAsset(item)}
                onmouseenter={() => (activeSuggestionIdx = idx)}
                class="flex min-h-[44px] sm:min-h-0 w-full items-center justify-between gap-2 px-3 py-2 text-left transition-colors {idx === activeSuggestionIdx
                  ? 'bg-[var(--bg-hover)]'
                  : 'hover:bg-[var(--bg-hover)]'}"
              >
                <div class="min-w-0 flex-1">
                  <p class="font-mono text-xs font-semibold text-[var(--text-primary)]">{item.symbol}</p>
                  <p class="truncate text-[11px] text-[var(--text-muted)]">{item.name}</p>
                </div>
                <span class="shrink-0 rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                  {item.badge}
                </span>
              </button>
            {/each}
          {/if}
        </div>
      {/if}
    </div>
  </div>

  <!-- Asset Price Header + Controls -->
  <div class="mt-4 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
    <div class="min-w-0">
      {#if activeAsset}
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="font-mono text-base sm:text-lg font-semibold text-[var(--text-primary)]">
            {chartData?.symbol ?? activeAsset.symbol}
          </h2>
          <span class="truncate text-xs sm:text-sm text-[var(--text-muted)]">
            {activeAsset.name}
          </span>
          {#if chartData}
            <span class="rounded border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--text-secondary)]">
              {chartData.exchange} · {chartData.currency}
            </span>
          {/if}
        </div>

        <div class="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1 tabular-nums">
          {#if $chartQ.isPending}
            <div class="h-7 w-36 rounded bg-[var(--bg-elevated)]"></div>
          {:else if chartData}
            <p class="font-mono text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
              {formatMarketPrice(chartData.latestPrice, chartData.currency)}
            </p>
            <span
              class="inline-flex items-center rounded-md px-2 py-0.5 font-mono text-xs font-semibold {isPositiveChange
                ? 'bg-[var(--positive-subtle)] text-[var(--positive)]'
                : 'bg-[var(--danger-subtle)] text-[var(--danger)]'}"
            >
              {isPositiveChange ? "+" : ""}{chartData.changePercent.toFixed(2)}% ({formatIntervalLabel(chartData.interval)})
            </span>
            {#if convertedPriceHint}
              <span class="font-mono text-xs text-[var(--text-muted)]">
                ≈ {convertedPriceHint}
              </span>
            {/if}
          {:else}
            <p class="text-sm text-[var(--text-muted)]">Harga belum tersedia</p>
          {/if}
        </div>
      {:else}
        <h2 class="text-base sm:text-lg font-semibold text-[var(--text-primary)]">Market Chart</h2>
        <p class="mt-0.5 text-xs text-[var(--text-muted)]">
          Pilih instrumen dari portofolio atau cari ticker di atas.
        </p>
      {/if}
    </div>

    <!-- Right Controls: Interval Segmented Bar (1j, 4j, 1D, 1M + custom +), Style, Markers, Add/Refresh -->
    <div class="flex flex-wrap items-center gap-2">
      <!-- Interval Selector (always ALL history) -->
      <div bind:this={intervalMenuEl} class="relative inline-flex items-center">
        <div
          role="group"
          aria-label="Interval candlestick"
          class="inline-flex flex-wrap items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5"
        >
          {#each visibleIntervals as item (item.value)}
            <button
              type="button"
              onclick={() => {
                interval = item.value;
                hoveredCandle = null;
              }}
              aria-pressed={interval === item.value}
              title={`Interval ${item.description}`}
              class="min-h-[44px] sm:min-h-[30px] min-w-[40px] sm:min-w-[34px] rounded-md px-2 py-1 font-mono text-[11px] font-medium transition-colors {interval === item.value
                ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
            >
              {item.label}
            </button>
          {/each}

          <button
            type="button"
            onclick={() => (intervalMenuOpen = !intervalMenuOpen)}
            aria-expanded={intervalMenuOpen}
            aria-haspopup="menu"
            aria-label="Tambah atau atur interval lain"
            title="Tambah interval lain (1m, 5m, 15m, 30m, 1W)"
            class="min-h-[44px] min-w-[44px] sm:min-h-[30px] sm:min-w-[30px] inline-flex items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors {intervalMenuOpen
              ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
              : 'hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'}"
          >
            <Plus size={14} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        {#if intervalMenuOpen}
          <div
            role="menu"
            aria-label="Pilih interval tambahan"
            class="absolute left-0 sm:left-auto sm:right-0 top-full z-40 mt-1.5 w-44 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] py-1 shadow-xl"
          >
            <p class="px-3 py-1.5 text-[10px] font-medium text-[var(--text-muted)]">
              Interval tambahan
            </p>
            {#each EXTRA_INTERVALS as extra (extra.value)}
              {@const isAdded = addedExtraIntervals.includes(extra.value)}
              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={isAdded}
                onclick={() => toggleExtraInterval(extra.value)}
                class="flex min-h-[44px] sm:min-h-[34px] w-full items-center justify-between px-3 py-1.5 text-left text-xs transition-colors hover:bg-[var(--bg-hover)]"
              >
                <span class="flex items-center gap-2">
                  <span class="w-8 font-mono font-semibold text-[var(--text-primary)]">{extra.label}</span>
                  <span class="text-[11px] text-[var(--text-muted)]">{extra.description}</span>
                </span>
                {#if isAdded}
                  <Check size={14} strokeWidth={2} class="text-[var(--accent-text)]" aria-hidden="true" />
                {/if}
              </button>
            {/each}
          </div>
        {/if}
      </div>

      <!-- Candle / Area Toggle -->
      <div
        role="group"
        aria-label="Tipe tampilan chart"
        class="inline-flex items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5"
      >
        <button
          type="button"
          onclick={() => (chartMode = "candle")}
          aria-pressed={chartMode === "candle"}
          aria-label="Candlestick chart"
          class="min-h-[44px] min-w-[44px] sm:min-h-[30px] sm:min-w-0 inline-flex items-center justify-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors {chartMode === 'candle'
            ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}"
        >
          <CandlestickChart size={14} strokeWidth={1.75} aria-hidden="true" />
          <span class="hidden sm:inline">Candle</span>
        </button>
        <button
          type="button"
          onclick={() => (chartMode = "area")}
          aria-pressed={chartMode === "area"}
          aria-label="Area line chart"
          class="min-h-[44px] min-w-[44px] sm:min-h-[30px] sm:min-w-0 inline-flex items-center justify-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors {chartMode === 'area'
            ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}"
        >
          <TrendingUp size={14} strokeWidth={1.75} aria-hidden="true" />
          <span class="hidden sm:inline">Area</span>
        </button>
      </div>

      {#if computedMarkers.length > 0}
        <button
          type="button"
          onclick={() => (showMarkers = !showMarkers)}
          aria-pressed={showMarkers}
          title="Tampilkan atau sembunyikan panah Buy/Sell dari riwayat transaksimu di chart"
          class="min-h-[44px] sm:min-h-[32px] rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors {showMarkers
            ? 'border-[var(--accent)] bg-[var(--accent-subtle)] text-[var(--accent-text)]'
            : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
        >
          Tx Markers ({computedMarkers.length})
        </button>
      {/if}

      {#if activeAsset && onAddInstrument && !isAlreadyInPortfolio}
        <button
          type="button"
          onclick={() => activeAsset && onAddInstrument?.(activeAsset)}
          class="min-h-[44px] sm:min-h-[32px] inline-flex items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors"
        >
          <Plus size={13} strokeWidth={1.75} aria-hidden="true" />
          <span>Track in portfolio</span>
        </button>
      {/if}

      <button
        type="button"
        onclick={() => $chartQ.refetch()}
        disabled={!activeAsset || $chartQ.isFetching}
        aria-label="Muat ulang data chart"
        class="min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] inline-flex items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] disabled:opacity-50 transition-colors"
      >
        <RefreshCw
          size={14}
          strokeWidth={1.75}
          class={$chartQ.isFetching ? "animate-spin" : ""}
          aria-hidden="true"
        />
      </button>
    </div>
  </div>

  <!-- OHLCV Crosshair Readout Strip -->
  {#if chartData && displayCandle}
    <div class="mt-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 font-mono tabular-nums">
      <!-- Mobile (< sm): Clean Date + Vol top row & 2x2 Open/High/Low/Close grid (no redundant Interval/Source) -->
      <div class="sm:hidden">
        <div class="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-1.5 text-[10px]">
          <span class="truncate text-[var(--text-muted)]">
            {formatCandleTime(displayCandle.time, isIntradayInterval)}
          </span>
          <span class="shrink-0 text-[var(--text-muted)]">
            Vol <strong class="ml-0.5 font-semibold text-[var(--text-secondary)]">{formatCompactVolume(displayCandle.volume)}</strong>
          </span>
        </div>
        <div class="mt-1.5 grid grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
          <div class="flex min-w-0 items-center justify-between gap-1.5">
            <span class="text-[var(--text-muted)]">Open</span>
            <span class="truncate text-[var(--text-primary)]">{formatMarketPrice(displayCandle.open, chartData.currency)}</span>
          </div>
          <div class="flex min-w-0 items-center justify-between gap-1.5">
            <span class="text-[var(--text-muted)]">High</span>
            <span class="truncate text-[var(--positive)]">{formatMarketPrice(displayCandle.high, chartData.currency)}</span>
          </div>
          <div class="flex min-w-0 items-center justify-between gap-1.5">
            <span class="text-[var(--text-muted)]">Low</span>
            <span class="truncate text-[var(--danger)]">{formatMarketPrice(displayCandle.low, chartData.currency)}</span>
          </div>
          <div class="flex min-w-0 items-center justify-between gap-1.5">
            <span class="text-[var(--text-muted)]">Close</span>
            <span class="truncate font-semibold text-[var(--text-primary)]">{formatMarketPrice(displayCandle.close, chartData.currency)}</span>
          </div>
        </div>
      </div>

      <!-- Tablet & Desktop (sm+): Single-row horizontal strip -->
      <div class="hidden sm:flex sm:flex-wrap sm:items-center sm:justify-between gap-x-4 gap-y-1 text-[11px]">
        <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span class="text-[var(--text-muted)]">
            {formatCandleTime(displayCandle.time, isIntradayInterval)}
          </span>
          <span>
            <span class="text-[var(--text-muted)]">O</span>
            <span class="ml-1 text-[var(--text-primary)]">{formatMarketPrice(displayCandle.open, chartData.currency)}</span>
          </span>
          <span>
            <span class="text-[var(--text-muted)]">H</span>
            <span class="ml-1 text-[var(--positive)]">{formatMarketPrice(displayCandle.high, chartData.currency)}</span>
          </span>
          <span>
            <span class="text-[var(--text-muted)]">L</span>
            <span class="ml-1 text-[var(--danger)]">{formatMarketPrice(displayCandle.low, chartData.currency)}</span>
          </span>
          <span>
            <span class="text-[var(--text-muted)]">C</span>
            <span class="ml-1 font-semibold text-[var(--text-primary)]">{formatMarketPrice(displayCandle.close, chartData.currency)}</span>
          </span>
        </div>
        <div class="flex items-center gap-3 text-[10px] text-[var(--text-muted)]">
          <span>Vol: <strong class="font-medium text-[var(--text-secondary)]">{formatCompactVolume(displayCandle.volume)}</strong></span>
          <span>Source: <strong class="font-medium uppercase text-[var(--text-secondary)]">{chartData.source}</strong></span>
        </div>
      </div>
    </div>
  {/if}

  <!-- Chart Canvas Area (Reserved height to prevent CLS) -->
  <div class="relative mt-3 h-[300px] sm:h-[350px] lg:h-[380px] w-full min-w-0 overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
    <div
      bind:this={chartContainer}
      class="h-full w-full {!activeAsset || $chartQ.isPending || $chartQ.isError || candles.length === 0 ? 'invisible' : ''}"
    ></div>

    {#if !activeAsset}
      <div class="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[var(--bg-surface)] px-4 text-center">
        <p class="text-xs font-medium text-[var(--text-primary)]">
          Belum ada aset yang dipilih
        </p>
        <p class="max-w-sm text-[11px] text-[var(--text-muted)]">
          Tambahkan instrumen ke portofolio atau cari simbol (misal BTC, BBCA.JK, atau AAPL) melalui kolom pencarian di atas untuk membuka chart.
        </p>
      </div>
    {:else if $chartQ.isPending}
      <div class="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[var(--bg-surface)] px-4 text-center">
        <RefreshCw size={18} strokeWidth={1.75} class="animate-spin text-[var(--accent-text)]" aria-hidden="true" />
        <p class="text-xs font-medium text-[var(--text-secondary)]">
          Memuat chart {activeAsset.symbol} ({formatIntervalLabel(interval)})...
        </p>
        <p class="text-[11px] text-[var(--text-muted)]">
          Mengambil histori penuh dari {activeAsset.type === "crypto" ? "Binance" : "Yahoo Finance"}.
        </p>
      </div>
    {:else if $chartQ.isError}
      <div class="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[var(--bg-surface)] px-4 text-center">
        <AlertCircle size={20} strokeWidth={1.75} class="text-[var(--danger)]" aria-hidden="true" />
        <div class="max-w-sm space-y-1">
          <p class="text-xs font-semibold text-[var(--text-primary)]">
            Gagal memuat chart untuk {activeAsset.symbol}
          </p>
          <p class="text-[11px] text-[var(--text-muted)]">
            {extractErrorMessage($chartQ.error)}
          </p>
        </div>
        <div class="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onclick={() => $chartQ.refetch()}
            class="min-h-[44px] sm:min-h-[36px] rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90 transition-opacity"
          >
            Coba lagi
          </button>
          {#if interval !== "1d"}
            <button
              type="button"
              onclick={() => (interval = "1d")}
              class="min-h-[44px] sm:min-h-[36px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors"
            >
              Ganti ke 1D
            </button>
          {/if}
        </div>
      </div>
    {:else if candles.length === 0}
      <div class="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[var(--bg-surface)] px-4 text-center">
        <p class="text-xs font-medium text-[var(--text-secondary)]">
          Belum ada data candle untuk {activeAsset.symbol} pada interval {formatIntervalLabel(interval)}.
        </p>
        <button
          type="button"
          onclick={() => (interval = "1d")}
          class="min-h-[44px] sm:min-h-[36px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
        >
          Ganti ke 1D
        </button>
      </div>
    {/if}
  </div>
</section>
