<script lang="ts">
  import { derived as derivedStore, writable } from "svelte/store";
  import { createQuery, createMutation, useQueryClient } from "@tanstack/svelte-query";
  import { api } from "$lib/api";
  import { extractErrorMessage } from "$lib/errors";
  import {
    formatCurrency,
    formatDate,
    formatRawCurrency,
  } from "$lib/utils/format";
  import { settingsStore } from "$lib/stores/settings.svelte";
  import { toast } from "$lib/stores/toast.svelte";
  import Modal from "$lib/components/Modal.svelte";
  import DatePicker from "$lib/components/DatePicker.svelte";
  import ConfirmDeleteModal from "$lib/components/ConfirmDeleteModal.svelte";
  import EmptyState from "$lib/components/EmptyState.svelte";
  import DonutChart, { type DonutSlice } from "$lib/components/DonutChart.svelte";
  import BarChart from "$lib/components/BarChart.svelte";
  import MarketChartCard from "$lib/components/MarketChartCard.svelte";
  import KpiGroup from "$lib/components/KpiGroup.svelte";
  import { Plus, Trash2, MoreVertical, Hand, GripVertical, Pencil } from "lucide-svelte";

  interface Instrument {
    id: number;
    symbol: string;
    name: string;
    type: string;
  }

  interface InstrumentTx {
    id: number;
    instrumentId: number;
    type: "buy" | "sell";
    quantity: string;
    price: string;
    fee: string;
    transactionDate: string;
    notes: string | null;
  }

  const queryClient = useQueryClient();

  const instrumentsQ = createQuery({
    queryKey: ["investment", "instruments"],
    queryFn: async () =>
      (await api.get<{ instruments: Instrument[] }>("/investment/instruments")).data.instruments,
  });

  const cryptoSymbolsQ = createQuery({
    queryKey: ["currency", "crypto", "symbols"],
    staleTime: 1000 * 60 * 60,
    queryFn: async () =>
      (
        await api.get<{ symbols: Array<{ symbol: string; id: string; name: string; image: string }> }>(
          "/currency/crypto/symbols"
        )
      ).data.symbols,
  });

  const cryptoLogoMap = $derived(
    new Map(($cryptoSymbolsQ.data ?? []).map((c) => [c.symbol.toUpperCase(), c.image]))
  );

  let failedLogos = $state<Record<number, boolean>>({});
  let stockLogoMap = $state<Record<string, string>>({});

  function getInstrumentLogo(inst: Instrument): string | null {
    if (failedLogos[inst.id]) return null;
    if (inst.type.toLowerCase() === "crypto") {
      return cryptoLogoMap.get(inst.symbol.toUpperCase()) ?? null;
    }
    return stockLogoMap[inst.symbol.toUpperCase()] ?? null;
  }

  const selectedInstStore = writable<Instrument | null>(null);
  let selectedInst = $state<Instrument | null>(null);
  let livePrice = $state<{ price: number; currency: string; changePercent24h: number | null } | null>(null);

  const txsQ = createQuery(
    derivedStore(selectedInstStore, ($inst) => ({
      queryKey: ["investment", "txs", $inst?.id],
      enabled: $inst !== null,
      queryFn: async () =>
        (
          await api.get<{ transactions: InstrumentTx[] }>(
            `/investment/instruments/${$inst!.id}/transactions`
          )
        ).data.transactions,
    }))
  );

  const totalHoldings = $derived.by(() => {
    const txs = $txsQ.data ?? [];
    return txs.reduce((acc, tx) => {
      const q = parseFloat(tx.quantity || "0");
      return tx.type === "buy" ? acc + q : acc - q;
    }, 0);
  });

  function formatHoldings(qty: number): string {
    if (Math.abs(qty) < 1e-10) return "0";
    return qty.toFixed(8).replace(/\.?0+$/, "");
  }

  let showInstModal = $state(false);
  let instSymbol = $state("");
  let instName = $state("");
  let instType = $state("stock");

  interface SymbolSuggestion {
    symbol: string;
    name: string;
    type: "stock" | "crypto";
    badge: string;
    exchange?: string;
  }

  let cryptoSymbolsCache = $state<Array<{ symbol: string; id: string; name: string }> | null>(null);
  let suggestions = $state<SymbolSuggestion[]>([]);
  let activeIndex = $state<number>(-1);
  let searchingSymbols = $state(false);
  let searchTimer: ReturnType<typeof setTimeout> | null = null;
  let dropdownEl = $state<HTMLDivElement | null>(null);

  async function runSymbolSearch(query: string) {
    const q = query.trim();
    if (q.length < 2) {
      suggestions = [];
      return;
    }

    searchingSymbols = true;
    try {
      if (!cryptoSymbolsCache) {
        const res = await api
          .get<{ symbols: Array<{ symbol: string; id: string; name: string }> }>("/currency/crypto/symbols")
          .catch(() => null);
        cryptoSymbolsCache = res?.data.symbols ?? [];
      }

      const qLower = q.toLowerCase();
      const cryptoMatches: SymbolSuggestion[] = (cryptoSymbolsCache ?? [])
        .filter(
          (c) =>
            c.symbol.toLowerCase().includes(qLower) || c.name.toLowerCase().includes(qLower)
        )
        .slice(0, 5)
        .map((c) => ({
          symbol: c.symbol,
          name: c.name,
          type: "crypto",
          badge: "Crypto",
        }));

      const stockRes = await api
        .get<{ matches: Array<{ symbol: string; name: string; exchange: string; type: string }> }>(
          `/currency/stock/search?q=${encodeURIComponent(q)}`
        )
        .catch(() => null);

      const stockMatches: SymbolSuggestion[] = (stockRes?.data.matches ?? [])
        .slice(0, 6)
        .map((s) => ({
          symbol: s.symbol,
          name: s.name,
          type: "stock",
          badge: s.exchange ? `Stock · ${s.exchange}` : "Stock",
          exchange: s.exchange,
        }));

      suggestions = [...cryptoMatches, ...stockMatches];
      activeIndex = suggestions.length > 0 ? 0 : -1;
    } finally {
      searchingSymbols = false;
    }
  }

  function handleSymbolInput(val: string) {
    instSymbol = val;
    activeIndex = -1;
    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      runSymbolSearch(val);
    }, 300);
  }

  function selectSuggestion(item: SymbolSuggestion) {
    instSymbol = item.symbol;
    instName = item.name;
    instType = item.type;
    suggestions = [];
    activeIndex = -1;
  }

  function handleSymbolKeydown(e: KeyboardEvent) {
    if (suggestions.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % suggestions.length;
      dropdownEl?.children[activeIndex]?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      activeIndex = activeIndex <= 0 ? suggestions.length - 1 : activeIndex - 1;
      dropdownEl?.children[activeIndex]?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && activeIndex >= 0 && activeIndex < suggestions.length) {
      e.preventDefault();
      selectSuggestion(suggestions[activeIndex]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      suggestions = [];
      activeIndex = -1;
    }
  }

  let showTxModal = $state(false);
  let editingTxId = $state<number | null>(null);
  let openMenuTxId = $state<number | null>(null);
  let txType = $state<"buy" | "sell">("buy");
  let txQty = $state<string>("");
  let txPrice = $state<string>("");
  let txFee = $state<string>("");
  let txQtyManual = $state(false);
  let txDate = $state(new Date().toISOString().slice(0, 10));
  let txNotes = $state("");

  const activeCurrency = $derived(settingsStore.currency);
  const currencySymbol = $derived(settingsStore.currencySymbol);

  function parseInputAmount(raw: string): number {
    if (!raw) return NaN;
    if (activeCurrency === "IDR") {
      const cleaned = raw.replace(/\./g, "").replace(",", ".");
      return parseFloat(cleaned);
    }
    const cleaned = raw.replace(/,/g, "");
    return parseFloat(cleaned);
  }

  function formatInputAmount(raw: string): string {
    if (activeCurrency === "IDR") {
      const digitsAndComma = raw.replace(/[^0-9,]/g, "");
      const [intPart, decPart] = digitsAndComma.split(",");
      const formattedInt = (intPart ?? "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      return decPart !== undefined ? `${formattedInt},${decPart.slice(0, 2)}` : formattedInt;
    }
    const digitsAndDot = raw.replace(/[^0-9.]/g, "");
    const [intPart, decPart] = digitsAndDot.split(".");
    const formattedInt = (intPart ?? "").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return decPart !== undefined ? `${formattedInt}.${decPart.slice(0, 2)}` : formattedInt;
  }

  function openTxModal() {
    editingTxId = null;
    txQtyManual = false;
    txType = "buy";
    txDate = new Date().toISOString().slice(0, 10);
    txQty = "";
    if (livePrice) {
      const raw = activeCurrency === "IDR"
        ? String(Math.round(livePrice.price))
        : (Math.round(livePrice.price * 100) / 100).toString();
      txPrice = formatInputAmount(raw);
    } else {
      txPrice = "";
    }
    txFee = "";
    txNotes = "";
    showTxModal = true;
  }

  function openEditTxModal(tx: InstrumentTx) {
    editingTxId = tx.id;
    txQtyManual = true;
    txType = tx.type;
    txDate = tx.transactionDate.slice(0, 10);
    txQty = parseFloat(tx.quantity).toString();
    txNotes = tx.notes ?? "";

    const rate = activeCurrency === "USD" ? settingsStore.usdRate : 1;
    const displayPrice = parseFloat(tx.price) / rate;
    const displayFee = parseFloat(tx.fee) / rate;

    txPrice = formatInputAmount(
      activeCurrency === "IDR"
        ? String(Math.round(displayPrice))
        : (Math.round(displayPrice * 100) / 100).toString()
    );
    txFee = displayFee > 0
      ? formatInputAmount(
          activeCurrency === "IDR"
            ? String(Math.round(displayFee))
            : (Math.round(displayFee * 100) / 100).toString()
        )
      : "";

    openMenuTxId = null;
    showTxModal = true;
  }

  function recalcTxQty() {
    if (txQtyManual) return;
    const feeVal = parseInputAmount(txFee);
    const priceVal = parseInputAmount(txPrice);
    if (!Number.isNaN(feeVal) && !Number.isNaN(priceVal) && feeVal > 0 && priceVal > 0) {
      const qty = feeVal / priceVal;
      txQty = qty.toFixed(8).replace(/\.?0+$/, "");
    } else {
      txQty = "";
    }
  }

  let deleteTarget = $state<{ kind: "instrument" | "tx"; id: number; label: string } | null>(null);

  const ORDER_STORAGE_KEY = "ledger_instrument_order";
  let openMenuInstId = $state<number | null>(null);
  let reorderMode = $state(false);
  let draggingInstId = $state<number | null>(null);
  let dragOverInstId = $state<number | null>(null);
  let savedOrder = $state<number[]>(
    typeof window !== "undefined"
      ? JSON.parse(localStorage.getItem("ledger_instrument_order") ?? "[]")
      : []
  );

  const orderedInstruments = $derived.by(() => {
    const list = $instrumentsQ.data ?? [];
    if (savedOrder.length === 0) return list;
    const rank = new Map(savedOrder.map((id, idx) => [id, idx]));
    return [...list].sort((a, b) => {
      const ra = rank.get(a.id) ?? Number.MAX_SAFE_INTEGER;
      const rb = rank.get(b.id) ?? Number.MAX_SAFE_INTEGER;
      return ra - rb;
    });
  });

  function persistOrder(ids: number[]) {
    savedOrder = ids;
    if (typeof window !== "undefined") {
      localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(ids));
    }
  }

  function handleDropInstrument(targetId: number) {
    if (draggingInstId === null || draggingInstId === targetId) return;
    const currentIds = orderedInstruments.map((i) => i.id);
    const fromIdx = currentIds.indexOf(draggingInstId);
    const toIdx = currentIds.indexOf(targetId);
    if (fromIdx === -1 || toIdx === -1) return;

    const updated = [...currentIds];
    const [moved] = updated.splice(fromIdx, 1);
    updated.splice(toIdx, 0, moved);
    persistOrder(updated);

    draggingInstId = null;
    dragOverInstId = null;
  }

  async function fetchLivePrice(inst: Instrument) {
    livePrice = null;
    try {
      const targetCurr = settingsStore.currency;
      const endpoint =
        inst.type.toLowerCase() === "crypto"
          ? `/currency/crypto/${encodeURIComponent(inst.symbol)}?currency=${targetCurr.toLowerCase()}`
          : `/currency/stock/${encodeURIComponent(inst.symbol)}`;
      const { data } = await api.get<{
        price: { price: number; currency: string; changePercent24h: number | null; logoUrl?: string | null };
      }>(endpoint);

      if (data.price.logoUrl) {
        stockLogoMap = { ...stockLogoMap, [inst.symbol.toUpperCase()]: data.price.logoUrl };
      }

      let displayPrice = data.price.price;
      let displayCurrency = data.price.currency.toUpperCase();
      if (displayCurrency !== targetCurr) {
        const rate = settingsStore.usdRate;
        if (displayCurrency === "IDR" && targetCurr === "USD") {
          displayPrice = displayPrice / rate;
          displayCurrency = "USD";
        } else if (displayCurrency === "USD" && targetCurr === "IDR") {
          displayPrice = displayPrice * rate;
          displayCurrency = "IDR";
        }
      }

      livePrice = {
        ...data.price,
        price: displayPrice,
        currency: displayCurrency,
      };
    } catch {
      livePrice = null;
    }
  }

  function selectInstrument(inst: Instrument) {
    selectedInst = inst;
    selectedInstStore.set(inst);
    fetchLivePrice(inst);
  }

  $effect(() => {
    if (selectedInst === null && orderedInstruments.length > 0) {
      selectInstrument(orderedInstruments[0]);
    }
  });

  $effect(() => {
    for (const inst of orderedInstruments) {
      const sym = inst.symbol.toUpperCase();
      if (inst.type.toLowerCase() !== "crypto" && !stockLogoMap[sym]) {
        api
          .get<{ price: { logoUrl?: string | null } }>(`/currency/stock/${encodeURIComponent(inst.symbol)}`)
          .then(({ data }) => {
            if (data.price.logoUrl) {
              stockLogoMap = { ...stockLogoMap, [sym]: data.price.logoUrl };
            }
          })
          .catch(() => {});
      }
    }
  });

  function invalidatePortfolioSummary() {
    queryClient.invalidateQueries({ queryKey: ["investment", "summary"] });
    queryClient.invalidateQueries({ queryKey: ["investment", "recent"] });
  }

  const createInstMut = createMutation({
    mutationFn: async () =>
      api.post("/investment/instruments", {
        symbol: instSymbol.trim().toUpperCase(),
        name: instName.trim(),
        type: instType,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investment", "instruments"] });
      invalidatePortfolioSummary();
      toast.success("Instrument added");
      showInstModal = false;
      instSymbol = "";
      instName = "";
      suggestions = [];
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const saveTxMut = createMutation({
    mutationFn: async () => {
      const rate = activeCurrency === "USD" ? settingsStore.usdRate : 1;
      const rawPrice = parseInputAmount(txPrice) || 0;
      const rawFee = parseInputAmount(txFee) || 0;
      const body = {
        type: txType,
        quantity: parseFloat(txQty) || 0,
        price: Math.round(rawPrice * rate * 100) / 100,
        fee: Math.round(rawFee * rate * 100) / 100,
        transactionDate: txDate,
        notes: txNotes || undefined,
      };
      if (editingTxId !== null) {
        return api.patch(`/investment/transactions/${editingTxId}`, body);
      }
      return api.post(`/investment/instruments/${selectedInst!.id}/transactions`, body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investment", "txs", selectedInst?.id] });
      invalidatePortfolioSummary();
      toast.success(editingTxId !== null ? "Transaction updated" : "Transaction recorded");
      showTxModal = false;
      editingTxId = null;
      txQty = "";
      txPrice = "";
      txFee = "";
      txQtyManual = false;
      txNotes = "";
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const deleteMut = createMutation({
    mutationFn: async (target: { kind: "instrument" | "tx"; id: number }) =>
      target.kind === "instrument"
        ? api.delete(`/investment/instruments/${target.id}`)
        : api.delete(`/investment/transactions/${target.id}`),
    onSuccess: (_, vars) => {
      if (vars.kind === "instrument") {
        queryClient.invalidateQueries({ queryKey: ["investment", "instruments"] });
        if (selectedInst?.id === vars.id) {
          selectedInst = null;
          selectedInstStore.set(null);
        }
      } else {
        queryClient.invalidateQueries({ queryKey: ["investment", "txs", selectedInst?.id] });
      }
      invalidatePortfolioSummary();
      toast.success("Deleted successfully");
      deleteTarget = null;
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  // 5-Color Instrument Type Allocation Donut
  const typeSlices = $derived.by((): DonutSlice[] => {
    const counts = new Map<string, number>();
    for (const inst of $instrumentsQ.data ?? []) {
      const label = inst.type === "stock" ? "Stocks" : inst.type === "crypto" ? "Crypto" : inst.type === "bond" ? "Bonds" : "Other";
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return [...counts.entries()].map(([label, value]) => ({ label, value }));
  });

  // DCA What-If Simulator (Annuity Due — setoran awal bulan)
  let dcaMonthly = $state<number>(5000000);
  let dcaYears = $state<number>(5);
  let dcaReturnPct = $state<number>(8);

  function formatDcaDots(val: number): string {
    return val > 0 ? new Intl.NumberFormat("id-ID").format(val) : "";
  }

  function handleDcaMonthlyInput(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const digits = input.value.replace(/\D/g, "");
    const parsed = digits ? Number(digits) : 0;
    dcaMonthly = parsed;
    input.value = formatDcaDots(parsed);
  }

  const dcaMonths = $derived(Math.max(1, Math.min(50, Number(dcaYears) || 1)) * 12);
  const dcaPrincipal = $derived((Number(dcaMonthly) || 0) * dcaMonths);
  const dcaFutureValue = $derived.by(() => {
    const pmt = Math.max(0, Number(dcaMonthly) || 0);
    const n = dcaMonths;
    const annual = Math.max(0, Math.min(100, Number(dcaReturnPct) || 0));
    const r = annual / 100 / 12;
    if (r === 0) return pmt * n;
    return Math.round(pmt * ((Math.pow(1 + r, n) - 1) / r) * (1 + r));
  });
  const dcaGain = $derived(Math.max(0, dcaFutureValue - dcaPrincipal));
  const dcaGainPct = $derived(dcaPrincipal > 0 ? (dcaGain / dcaPrincipal) * 100 : 0);
  const dcaPrincipalRatio = $derived(dcaFutureValue > 0 ? Math.round((dcaPrincipal / dcaFutureValue) * 100) : 100);

  // Portfolio Summary with real live market value, unrealized/realized PnL, and monthly series
  interface HoldingSummary {
    instrumentId: number;
    symbol: string;
    name: string;
    type: string;
    quantity: number;
    avgBuyPrice: number;
    costBasis: number;
    livePrice: number;
    marketValue: number;
    unrealizedPnl: number;
    unrealizedPnlPct: number;
    realizedPnl: number;
    totalFees: number;
    allocationPct: number;
  }

  interface PortfolioSummary {
    portfolioValue: number;
    totalCostBasis: number;
    unrealizedPnl: number;
    unrealizedPnlPct: number;
    realizedPnl: number;
    totalFees: number;
    alertsCount: number;
    topAlertLabel: string;
    holdings: HoldingSummary[];
    monthlySeries: Array<{ month: string; costBasis: number; marketValue: number }>;
  }

  const summaryQ = createQuery({
    queryKey: ["investment", "summary"],
    queryFn: async () => (await api.get<{ summary: PortfolioSummary }>("/investment/summary")).data.summary,
  });

  const summary = $derived($summaryQ.data);
  const holdings = $derived(summary?.holdings ?? []);

  const treemapItems = $derived.by(() => {
    return holdings.slice(0, 4).map((h) => ({
      holding: h,
      inst: orderedInstruments.find((i) => i.id === h.instrumentId) ?? {
        id: h.instrumentId,
        symbol: h.symbol,
        name: h.name,
        type: h.type,
      },
    }));
  });

  const monthlyValueCost = $derived.by(() => {
    const pts = (summary?.monthlySeries ?? []).slice(-6);
    return {
      labels: pts.map((p) => p.month),
      cost: pts.map((p) => Math.round(p.costBasis)),
      value: pts.map((p) => Math.round(p.marketValue)),
    };
  });

  function formatSignedCurrency(val: number): string {
    const sign = val > 0 ? "+" : val < 0 ? "-" : "";
    return `${sign}${formatCurrency(Math.abs(val))}`;
  }

  function formatSignedPct(val: number): string {
    const sign = val > 0 ? "+" : "";
    return `${sign}${val.toFixed(1)}%`;
  }

  function openAddInstrumentPrefilled(asset: { symbol: string; name: string; type: "crypto" | "stock" }) {
    instSymbol = asset.symbol;
    instName = asset.name;
    instType = asset.type;
    suggestions = [];
    activeIndex = -1;
    showInstModal = true;
  }
</script>

<div class="space-y-6">
  <div class="flex flex-wrap items-center justify-between gap-4">
    <div>
      <h1 class="text-xl font-semibold text-[var(--text-primary)]">Investment Portfolio</h1>
      <p class="mt-1 text-sm text-[var(--text-muted)]">Live market prices, instrument ledger & rebalancing.</p>
    </div>

    <div class="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        onclick={() => (showInstModal = true)}
        class="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors"
      >
        <Plus size={15} strokeWidth={1.5} />
        <span>Add instrument</span>
      </button>
      {#if selectedInst}
        <button
          type="button"
          onclick={openTxModal}
          class="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90 transition-opacity"
        >
          <Plus size={15} strokeWidth={1.75} />
          <span>Record transaction</span>
        </button>
      {/if}
    </div>
  </div>

  <!-- Top KPI Row matching 2. Investment Portfolio & Ledger -->
  <KpiGroup
    mobileVariant="spotlight"
    items={[
      {
        label: "Portfolio value",
        shortLabel: "Value",
        value: $summaryQ.isPending ? "..." : formatCurrency(summary?.portfolioValue ?? 0),
        badge: summary ? formatSignedPct(summary.unrealizedPnlPct) : "0.0%",
        tone: (summary?.unrealizedPnl ?? 0) >= 0 ? "gain" : "loss",
      },
      {
        label: "Unrealized PnL",
        shortLabel: "Unrealized",
        value: $summaryQ.isPending ? "..." : formatSignedCurrency(summary?.unrealizedPnl ?? 0),
        badge: summary ? formatSignedPct(summary.unrealizedPnlPct) : "0.0%",
        tone: (summary?.unrealizedPnl ?? 0) >= 0 ? "gain" : "loss",
      },
      {
        label: "Realized & dividend",
        shortLabel: "Realized",
        value: $summaryQ.isPending ? "..." : formatSignedCurrency(summary?.realizedPnl ?? 0),
        badge: `Fee: ${formatCurrency(summary?.totalFees ?? 0)}`,
        tone: (summary?.realizedPnl ?? 0) >= 0 ? "gain" : "loss",
      },
      {
        label: "Allocation health",
        shortLabel: "Alerts",
        value: $summaryQ.isPending ? "..." : `${summary?.alertsCount ?? 0} alerts`,
        badge: summary?.topAlertLabel ?? "Balanced",
        tone: (summary?.alertsCount ?? 0) > 0 ? "warn" : "gain",
      },
    ]}
  />

  <!-- Interactive Live Market Chart (Portfolio Instruments + Search + Custom Interval) -->
  <MarketChartCard
    instruments={orderedInstruments}
    selectedInstrument={selectedInst}
    transactions={$txsQ.data ?? []}
    onSelectInstrument={selectInstrument}
    onAddInstrument={openAddInstrumentPrefilled}
  />

  <div class="grid grid-cols-[68px_minmax(0,1fr)] sm:grid-cols-[156px_minmax(0,1fr)] lg:grid-cols-[240px_minmax(0,1fr)] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
    <!-- Left Rail: Compact Scrollable Portfolio Switcher -->
    <div class="min-w-0 flex flex-col border-r border-[var(--border-hairline)] max-h-[430px] sm:max-h-[480px]">
      <div class="flex shrink-0 flex-col sm:flex-row items-center justify-between gap-1 border-b border-[var(--border-hairline)] px-1.5 py-2.5 sm:px-3 sm:py-3">
        <h2 class="truncate text-[11px] sm:text-xs font-medium text-[var(--text-primary)]">Portfolio</h2>
        {#if reorderMode}
          <button
            type="button"
            onclick={() => (reorderMode = false)}
            class="min-h-[28px] rounded-md bg-[var(--text-primary)] px-2 py-0.5 text-[10px] sm:text-[11px] font-medium text-[var(--text-inverse)]"
          >
            Selesai
          </button>
        {/if}
      </div>

      {#if $instrumentsQ.isPending}
        <p class="p-2.5 sm:p-3 text-center sm:text-left text-[11px] sm:text-xs text-[var(--text-muted)]">Loading...</p>
      {:else if orderedInstruments.length === 0}
        <div class="p-2 sm:p-3">
          <p class="text-center text-[10px] text-[var(--text-muted)] sm:hidden">Kosong</p>
          <div class="hidden sm:block">
            <EmptyState title="No instruments yet" description="Add a stock ticker (e.g. BBCA.JK) or crypto asset (BTC)." />
          </div>
        </div>
      {:else}
        <div role="list" class="flex-1 min-h-0 overflow-y-auto divide-y divide-[var(--border-hairline)]">
          {#each orderedInstruments as inst, idx (inst.id)}
            {@const logoUrl = getInstrumentLogo(inst)}
            {@const isSelected = selectedInst?.id === inst.id}
            {@const openUpward = idx === orderedInstruments.length - 1 && orderedInstruments.length > 1}
            <div
              draggable={reorderMode}
              ondragstart={() => (draggingInstId = inst.id)}
              ondragover={(e) => {
                if (!reorderMode) return;
                e.preventDefault();
                dragOverInstId = inst.id;
              }}
              ondrop={(e) => {
                if (!reorderMode) return;
                e.preventDefault();
                handleDropInstrument(inst.id);
              }}
              ondragend={() => {
                draggingInstId = null;
                dragOverInstId = null;
              }}
              role="listitem"
              class="relative flex flex-col sm:flex-row items-center justify-between gap-1 sm:gap-1.5 px-1 py-2 sm:px-2.5 sm:py-2.5 lg:px-3 transition-colors {isSelected
                ? 'bg-[var(--bg-elevated)] border-l-2 border-l-[var(--accent)]'
                : 'border-l-2 border-l-transparent hover:bg-[var(--bg-hover)]'} {reorderMode ? 'cursor-grab active:cursor-grabbing' : ''} {dragOverInstId === inst.id && draggingInstId !== inst.id
                ? 'border-t-2 border-t-[var(--accent)]'
                : ''} {draggingInstId === inst.id ? 'opacity-50' : ''}"
            >
              {#if reorderMode}
                <GripVertical size={13} strokeWidth={1.5} class="shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
              {/if}

              <button
                type="button"
                onclick={() => {
                  if (!reorderMode) selectInstrument(inst);
                }}
                aria-current={isSelected ? "true" : undefined}
                class="flex min-h-[44px] sm:min-h-[36px] w-full sm:flex-1 flex-col sm:flex-row items-center justify-center sm:justify-start gap-1 sm:gap-2 text-center sm:text-left min-w-0"
              >
                {#if logoUrl}
                  <img
                    src={logoUrl}
                    alt={inst.symbol}
                    onerror={() => (failedLogos = { ...failedLogos, [inst.id]: true })}
                    class="h-6 w-6 shrink-0 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] object-cover"
                  />
                {:else}
                  <div class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[9px] font-semibold text-[var(--text-secondary)]">
                    {inst.symbol.slice(0, 2).toUpperCase()}
                  </div>
                {/if}
                <div class="w-full min-w-0">
                  <p class="truncate text-[10px] sm:text-xs font-medium text-[var(--text-primary)]">{inst.symbol}</p>
                  <p class="hidden lg:block truncate text-[11px] text-[var(--text-muted)]">{inst.name}</p>
                </div>
              </button>

              {#if !reorderMode}
                <div class="relative hidden sm:block">
                  <button
                    type="button"
                    onclick={() => (openMenuInstId = openMenuInstId === inst.id ? null : inst.id)}
                    class="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
                    aria-label="Instrument options"
                  >
                    <MoreVertical size={14} strokeWidth={1.5} aria-hidden="true" />
                  </button>

                  {#if openMenuInstId === inst.id}
                    <div class="absolute right-0 z-40 w-40 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] py-1 shadow-xl {openUpward ? 'bottom-full mb-1' : 'top-full mt-1'}">
                      <button
                        type="button"
                        onclick={() => {
                          reorderMode = true;
                          openMenuInstId = null;
                        }}
                        class="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                      >
                        <Hand size={13} strokeWidth={1.5} class="text-[var(--text-secondary)]" aria-hidden="true" />
                        <span>Pindahkan urutan</span>
                      </button>
                      <button
                        type="button"
                        onclick={() => {
                          openMenuInstId = null;
                          deleteTarget = { kind: "instrument", id: inst.id, label: inst.symbol };
                        }}
                        class="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-[var(--danger)] hover:bg-[var(--bg-hover)]"
                      >
                        <Trash2 size={13} strokeWidth={1.5} aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  {/if}
                </div>
              {/if}
            </div>
          {/each}
        </div>
      {/if}
    </div>

    <!-- Right Pane: Primary Transaction History (Fixed Header & Total Footer, Scrollable List) -->
    <div class="min-w-0 flex flex-col max-h-[430px] sm:max-h-[480px] p-3 sm:p-5">
      {#if !selectedInst}
        <EmptyState
          title="Select an instrument"
          description="Choose an instrument on the left to view transaction history."
        />
      {:else}
        <div class="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3 sm:pb-4">
          <div class="min-w-0 flex-1">
            <h2 class="truncate text-base sm:text-lg font-semibold text-[var(--text-primary)]">{selectedInst.symbol}</h2>
            <p class="truncate text-xs sm:text-sm text-[var(--text-muted)]">{selectedInst.name}</p>
          </div>

          <div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onclick={openTxModal}
              class="min-h-[40px] sm:min-h-[34px] inline-flex items-center gap-1.5 rounded-lg bg-[var(--text-primary)] px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-medium text-[var(--text-inverse)]"
            >
              <Plus size={14} strokeWidth={1.75} aria-hidden="true" />
              <span class="sm:hidden">Record</span>
              <span class="hidden sm:inline">Record transaction</span>
            </button>

            <!-- Mobile-only instrument options menu so Reorder & Delete remain fully accessible -->
            {#if !reorderMode}
              <div class="relative sm:hidden">
                <button
                  type="button"
                  onclick={() => (openMenuInstId = openMenuInstId === selectedInst!.id ? null : selectedInst!.id)}
                  class="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                  aria-label="Instrument options"
                >
                  <MoreVertical size={15} strokeWidth={1.5} aria-hidden="true" />
                </button>

                {#if openMenuInstId === selectedInst.id}
                  <div class="absolute right-0 top-full z-40 mt-1 w-44 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] py-1 shadow-xl">
                    <button
                      type="button"
                      onclick={() => {
                        reorderMode = true;
                        openMenuInstId = null;
                      }}
                      class="flex min-h-[40px] w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                    >
                      <Hand size={14} strokeWidth={1.5} class="text-[var(--text-secondary)]" aria-hidden="true" />
                      <span>Pindahkan urutan</span>
                    </button>
                    <button
                      type="button"
                      onclick={() => {
                        openMenuInstId = null;
                        deleteTarget = { kind: "instrument", id: selectedInst!.id, label: selectedInst!.symbol };
                      }}
                      class="flex min-h-[40px] w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-[var(--danger)] hover:bg-[var(--bg-hover)]"
                    >
                      <Trash2 size={14} strokeWidth={1.5} aria-hidden="true" />
                      <span>Delete {selectedInst.symbol}</span>
                    </button>
                  </div>
                {/if}
              </div>
            {/if}
          </div>
        </div>

        <div class="mt-2 sm:mt-3 flex flex-1 min-h-0 flex-col">
          {#if $txsQ.isPending}
            <p class="py-2 text-xs sm:text-sm text-[var(--text-muted)]">Loading transactions...</p>
          {:else if ($txsQ.data ?? []).length === 0}
            <p class="py-2 text-xs sm:text-sm text-[var(--text-muted)]">No transactions recorded for this instrument yet.</p>
          {:else}
            {@const txList = $txsQ.data ?? []}
            <div class="flex-1 min-h-0 overflow-y-auto pr-1 divide-y divide-[var(--border-hairline)]">
              {#each txList as tx, idx (tx.id)}
                {@const openTxUpward = idx === txList.length - 1 && txList.length > 1}
                <div class="flex items-start sm:items-center justify-between gap-2 py-2.5 sm:py-3">
                  <div class="min-w-0 flex-1">
                    <p class="truncate text-xs sm:text-sm font-medium text-[var(--text-primary)]">
                      <span class={tx.type === "buy" ? "text-[var(--positive)]" : "text-[var(--danger)]"}>
                        {tx.type === "buy" ? "Buy" : "Sell"}
                      </span>
                      <span class="ml-1.5 sm:ml-2 tabular-nums">{parseFloat(tx.quantity)} unit</span>
                    </p>
                    <p class="mt-0.5 font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)] sm:hidden">
                      {formatCurrency(tx.price)}
                    </p>
                    <p class="mt-0.5 truncate text-[11px] sm:text-xs text-[var(--text-muted)]">
                      {formatDate(tx.transactionDate)}{tx.notes ? ` · ${tx.notes}` : ""}
                    </p>
                  </div>
                  <div class="flex shrink-0 items-center gap-2 sm:gap-3">
                    <span class="hidden sm:inline text-sm tabular-nums text-[var(--text-primary)]">
                      {formatCurrency(tx.price)}
                    </span>
                    <div class="relative">
                      <button
                        type="button"
                        onclick={() => (openMenuTxId = openMenuTxId === tx.id ? null : tx.id)}
                        class="flex min-h-[36px] min-w-[36px] sm:min-h-0 sm:min-w-0 items-center justify-center rounded p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                        aria-label="Transaction options"
                      >
                        <MoreVertical size={14} strokeWidth={1.5} aria-hidden="true" />
                      </button>

                      {#if openMenuTxId === tx.id}
                        <div class="absolute right-0 z-40 w-36 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] py-1 shadow-xl {openTxUpward ? 'bottom-full mb-1' : 'top-full mt-1'}">
                          <button
                            type="button"
                            onclick={() => openEditTxModal(tx)}
                            class="flex min-h-[40px] sm:min-h-0 w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                          >
                            <Pencil size={13} strokeWidth={1.5} class="text-[var(--text-secondary)]" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onclick={() => {
                              openMenuTxId = null;
                              deleteTarget = { kind: "tx", id: tx.id, label: `Transaction #${tx.id}` };
                            }}
                            class="flex min-h-[40px] sm:min-h-0 w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-[var(--danger)] hover:bg-[var(--bg-hover)]"
                          >
                            <Trash2 size={13} strokeWidth={1.5} aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </div>
                      {/if}
                    </div>
                  </div>
                </div>
              {/each}
            </div>

            <div class="mt-2 flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[var(--border-strong)] pt-3">
              <span class="text-xs sm:text-sm text-[var(--text-secondary)]">Total {selectedInst.symbol}</span>
              <div class="text-right tabular-nums">
                <p class="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                  {formatHoldings(totalHoldings)} {selectedInst.symbol}
                </p>
                {#if livePrice}
                  <p class="text-[11px] sm:text-xs text-[var(--text-muted)]">
                    ≈ {formatRawCurrency(totalHoldings * livePrice.price, livePrice.currency)}
                  </p>
                {/if}
              </div>
            </div>
          {/if}
        </div>
      {/if}
    </div>
  </div>

  <!-- Portfolio Treemap (Left) + Market Value vs Cost Basis BarChart (Right) -->
  <div class="grid gap-6 lg:grid-cols-12">
    <div class="lg:col-span-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5 flex flex-col">
      <div class="mb-3 flex flex-wrap items-center justify-between gap-1.5">
        <h2 class="text-sm font-medium text-[var(--text-primary)]">Portfolio treemap</h2>
        <span class="text-[10px] sm:text-[11px] text-[var(--text-muted)]">Size = Market Value • Color = PnL</span>
      </div>

      {#if treemapItems.length === 0}
        <p class="text-xs text-[var(--text-muted)]">Add instruments & transactions to view the allocation treemap.</p>
      {:else}
        <div class="grid flex-1 grid-cols-2 gap-2 min-h-[200px] sm:min-h-[210px]">
          {#if treemapItems[0]}
            {@const item = treemapItems[0]}
            {@const pos = item.holding.unrealizedPnl >= 0}
            <button
              type="button"
              onclick={() => selectInstrument(item.inst)}
              class="flex min-w-0 flex-col justify-between rounded-lg border border-[var(--border-hairline)] p-2.5 sm:p-3.5 text-left transition {pos ? 'bg-[var(--positive-subtle)] hover:border-[var(--positive)]' : 'bg-[var(--danger-subtle)] hover:border-[var(--danger)]'}"
            >
              <div class="min-w-0">
                <p class="truncate font-mono text-xs sm:text-sm font-semibold text-[var(--text-primary)]">{item.holding.symbol}</p>
                <p class="font-mono text-[11px] sm:text-xs font-medium {pos ? 'text-[var(--positive)]' : 'text-[var(--danger)]'}">
                  {formatSignedPct(item.holding.unrealizedPnlPct)}
                </p>
              </div>
              <p class="truncate font-mono text-[10px] sm:text-xs tabular-nums text-[var(--text-secondary)]">
                {formatCurrency(item.holding.marketValue)} ({item.holding.allocationPct.toFixed(0)}%)
              </p>
            </button>
          {/if}

          <div class="flex min-w-0 flex-col gap-2">
            {#if treemapItems[1]}
              {@const item = treemapItems[1]}
              <button
                type="button"
                onclick={() => selectInstrument(item.inst)}
                class="flex min-w-0 flex-1 flex-col justify-between rounded-lg bg-[var(--accent)] p-2.5 sm:p-3 text-left text-[var(--accent-ink)] transition hover:opacity-90"
              >
                <p class="truncate font-mono text-[11px] sm:text-xs font-semibold">
                  {item.holding.symbol} • {formatSignedPct(item.holding.unrealizedPnlPct)}
                </p>
                <p class="truncate font-mono text-[10px] sm:text-[11px] font-medium tabular-nums">
                  {formatCurrency(item.holding.marketValue)} ({item.holding.allocationPct.toFixed(0)}%)
                </p>
              </button>
            {/if}

            {#if treemapItems.length > 2}
              <div class="grid flex-1 grid-cols-2 gap-2">
                {#each treemapItems.slice(2, 4) as item}
                  {@const pos = item.holding.unrealizedPnl >= 0}
                  <button
                    type="button"
                    onclick={() => selectInstrument(item.inst)}
                    class="flex min-w-0 flex-col justify-between rounded-lg border border-[var(--border-hairline)] p-2 sm:p-2.5 text-left transition hover:border-[var(--border-strong)] {pos ? 'bg-[var(--bg-elevated)]' : 'bg-[var(--danger-subtle)]'}"
                  >
                    <p class="truncate font-mono text-[11px] sm:text-xs font-semibold text-[var(--text-primary)]">{item.holding.symbol}</p>
                    <p class="font-mono text-[10px] sm:text-[11px] {pos ? 'text-[var(--positive)]' : 'text-[var(--danger)]'}">
                      {formatSignedPct(item.holding.unrealizedPnlPct)}
                    </p>
                  </button>
                {/each}
              </div>
            {/if}
          </div>
        </div>
      {/if}
    </div>

    <div class="lg:col-span-7 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
      <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-sm font-medium text-[var(--text-primary)]">Market value vs cost basis</h2>
        <div class="flex items-center gap-2 font-mono text-[11px]">
          <span class="rounded bg-[var(--warning-subtle)] px-2 py-0.5 text-[var(--warning)]">Cost: {formatCurrency(summary?.totalCostBasis ?? 0)}</span>
          <span class="rounded bg-[var(--positive-subtle)] px-2 py-0.5 text-[var(--positive)]">Value: {formatCurrency(summary?.portfolioValue ?? 0)}</span>
        </div>
      </div>

      {#if monthlyValueCost.labels.length > 0}
        <BarChart
          labels={monthlyValueCost.labels}
          series={[
            { label: "Cost Basis", values: monthlyValueCost.cost, color: settingsStore.activeTheme.chart.barMuted },
            { label: "Est. Value", values: monthlyValueCost.value, color: settingsStore.activeTheme.chart.barPrimary },
          ]}
          heightClass="h-48 sm:h-52"
        />
      {:else}
        <p class="text-xs text-[var(--text-muted)]">No transaction history yet to display the chart.</p>
      {/if}
    </div>
  </div>

  <!-- Bottom Row: Komposisi 5-Color Donut + DCA What-If Simulator -->
  <div class="grid gap-6 lg:grid-cols-2">
    <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-sm font-medium text-[var(--text-primary)]">Asset type breakdown</h2>
        <span class="text-xs text-[var(--text-muted)]">{($instrumentsQ.data ?? []).length} assets tracked</span>
      </div>
      {#if typeSlices.length > 0}
        <DonutChart
          slices={typeSlices}
          centerLabel="Assets"
          centerValue={String(($instrumentsQ.data ?? []).length)}
        />
      {:else}
        <p class="text-xs text-[var(--text-muted)]">Add instruments to view the composition chart.</p>
      {/if}
    </div>

    <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
      <div class="flex items-center justify-between gap-2">
        <div>
          <h2 class="text-sm font-medium text-[var(--text-primary)]">DCA What-If Simulator</h2>
          <p class="mt-0.5 text-[11px] text-[var(--text-muted)]">Simulate monthly contributions at the start of each month (monthly compounding)</p>
        </div>
        <span class="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
          {dcaMonths} mo
        </span>
      </div>

      <div class="flex flex-wrap gap-1.5">
        {#each [[1000000, "Rp 1M"], [2500000, "Rp 2.5M"], [5000000, "Rp 5M"], [10000000, "Rp 10M"]] as [presetVal, presetLabel]}
          <button
            type="button"
            onclick={() => (dcaMonthly = presetVal as number)}
            class="rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition {dcaMonthly === presetVal
              ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
              : 'border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'}"
          >
            {presetLabel}
          </button>
        {/each}
      </div>

      <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div>
          <label for="dca-m" class="block text-[11px] font-medium text-[var(--text-secondary)]">Monthly / IDR</label>
          <div class="relative mt-1">
            <span class="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-[11px] text-[var(--text-muted)]">Rp</span>
            <input
              id="dca-m"
              type="text"
              inputmode="numeric"
              value={formatDcaDots(dcaMonthly)}
              oninput={handleDcaMonthlyInput}
              placeholder="5.000.000"
              class="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] pl-8 pr-2.5 py-2 font-mono text-xs tabular-nums text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none transition-colors"
            />
          </div>
        </div>
        <div>
          <label for="dca-y" class="block text-[11px] font-medium text-[var(--text-secondary)]">Horizon</label>
          <div class="relative mt-1">
            <input
              id="dca-y"
              type="number"
              bind:value={dcaYears}
              min={1}
              max={50}
              class="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] pl-2.5 pr-9 py-2 font-mono text-xs tabular-nums text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none transition-colors"
            />
            <span class="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[11px] text-[var(--text-muted)]">yrs</span>
          </div>
        </div>
        <div>
          <label for="dca-r" class="block text-[11px] font-medium text-[var(--text-secondary)]">Annual return</label>
          <div class="relative mt-1">
            <input
              id="dca-r"
              type="number"
              bind:value={dcaReturnPct}
              min={0}
              max={100}
              step={0.5}
              class="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] pl-2.5 pr-7 py-2 font-mono text-xs tabular-nums text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none transition-colors"
            />
            <span class="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[11px] text-[var(--text-muted)]">%</span>
          </div>
        </div>
      </div>

      <!-- Structured Result Breakdown -->
      <div class="rounded-lg border border-[var(--accent)]/30 bg-[var(--bg-elevated)] p-3.5 space-y-3">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p class="text-[11px] text-[var(--text-muted)]">Projected future value</p>
            <p class="mt-0.5 font-mono text-lg font-bold tabular-nums text-[var(--accent-text)]">
              {formatCurrency(dcaFutureValue)}
            </p>
          </div>
          <span class="rounded-md bg-[var(--positive-subtle)] px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[var(--positive)]">
            +{dcaGainPct.toFixed(1)}% return
          </span>
        </div>

        <div class="h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-hairline)] flex">
          <div class="h-full bg-[var(--text-muted)]/50 transition-all" style="width: {dcaPrincipalRatio}%"></div>
          <div class="h-full bg-[var(--accent)] transition-all" style="width: {100 - dcaPrincipalRatio}%"></div>
        </div>

        <div class="grid grid-cols-2 gap-2.5 pt-0.5">
          <div class="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2">
            <p class="text-[10px] text-[var(--text-muted)]">Total principal invested</p>
            <p class="mt-0.5 font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
              {formatCurrency(dcaPrincipal)}
            </p>
          </div>
          <div class="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2">
            <p class="text-[10px] text-[var(--text-muted)]">Estimated compound gain</p>
            <p class="mt-0.5 font-mono text-xs font-semibold tabular-nums text-[var(--positive)]">
              +{formatCurrency(dcaGain)}
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<Modal open={showInstModal} title="Add instrument" onclose={() => (showInstModal = false)}>
  <form
    onsubmit={(e) => {
      e.preventDefault();
      $createInstMut.mutate();
    }}
    class="space-y-4"
  >
    <div class="relative">
      <label for="inst-sym" class="block text-xs font-medium text-[var(--text-secondary)]">Cari atau ketik Symbol / Ticker</label>
      <input
        id="inst-sym"
        type="text"
        value={instSymbol}
        oninput={(e) => handleSymbolInput((e.currentTarget as HTMLInputElement).value)}
        onkeydown={handleSymbolKeydown}
        required
        autocomplete="off"
        placeholder="Ketik misal BBCA, AAPL, atau BTC"
        class="mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none transition-colors"
      />
      {#if searchingSymbols}
        <p class="mt-1 text-xs text-[var(--text-muted)]">Searching stock & crypto tickers...</p>
      {/if}
      {#if suggestions.length > 0}
        <div
          bind:this={dropdownEl}
          class="absolute left-0 right-0 top-full z-50 mt-1 max-h-52 overflow-y-auto rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-xl divide-y divide-[var(--border-hairline)]"
        >
          {#each suggestions as item, idx}
            <button
              type="button"
              onclick={() => selectSuggestion(item)}
              onmouseenter={() => (activeIndex = idx)}
              class="flex w-full items-center justify-between gap-3 px-3 py-2 text-left transition-colors {idx === activeIndex
                ? 'bg-[var(--bg-hover)]'
                : 'hover:bg-[var(--bg-hover)]'}"
            >
              <div class="min-w-0 flex-1">
                <p class="text-sm font-medium text-[var(--text-primary)]">{item.symbol}</p>
                <p class="truncate text-xs text-[var(--text-muted)]">{item.name}</p>
              </div>
              <span class="shrink-0 rounded border border-[var(--border-hairline)] px-2 py-0.5 text-xs text-[var(--text-secondary)]">
                {item.badge}
              </span>
            </button>
          {/each}
        </div>
      {/if}
    </div>
    <div>
      <label for="inst-name" class="block text-xs font-medium text-[var(--text-secondary)]">Instrument name</label>
      <input
        id="inst-name"
        type="text"
        bind:value={instName}
        required
        placeholder="Bank Central Asia"
        class="mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none transition-colors"
      />
    </div>
    <div>
      <span class="block text-xs font-medium text-[var(--text-secondary)]">Instrument type</span>
      <div class="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {#each [
          ["stock", "Stocks"],
          ["crypto", "Crypto"],
          ["mutual_fund", "Mutual Funds"],
          ["other", "Other"],
        ] as [val, label]}
          <button
            type="button"
            onclick={() => (instType = val as "stock" | "crypto" | "mutual_fund" | "other")}
            class="rounded-lg px-3 py-2 text-xs font-medium transition-colors {instType === val
              ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
              : 'border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'}"
          >
            {label}
          </button>
        {/each}
      </div>
    </div>
    <div class="flex justify-end gap-2.5 border-t border-[var(--border-hairline)] pt-4">
      <button
        type="button"
        onclick={() => (showInstModal = false)}
        class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={$createInstMut.isPending}
        class="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {$createInstMut.isPending ? "Saving..." : "Save instrument"}
      </button>
    </div>
  </form>
</Modal>

<Modal
  open={showTxModal}
  title={`${editingTxId !== null ? "Edit" : "Record"} ${selectedInst?.symbol ?? ""} transaction`}
  onclose={() => (showTxModal = false)}
>
  <form
    onsubmit={(e) => {
      e.preventDefault();
      $saveTxMut.mutate();
    }}
    class="space-y-4"
  >
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div>
        <span class="block text-xs font-medium text-[var(--text-secondary)]">Aksi</span>
        <div class="mt-1.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onclick={() => (txType = "buy")}
            class="rounded-lg px-3 py-2.5 text-xs font-semibold transition-colors {txType === 'buy'
              ? 'border border-[var(--positive)]/40 bg-[var(--positive-subtle)] text-[var(--positive)]'
              : 'border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'}"
          >
            Buy
          </button>
          <button
            type="button"
            onclick={() => (txType = "sell")}
            class="rounded-lg px-3 py-2.5 text-xs font-semibold transition-colors {txType === 'sell'
              ? 'border border-[var(--danger)]/40 bg-[var(--danger-subtle)] text-[var(--danger)]'
              : 'border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'}"
          >
            Sell
          </button>
        </div>
      </div>
      <div>
        <label for="tx-date" class="block text-xs font-medium text-[var(--text-secondary)]">Tanggal</label>
        <div class="mt-1.5">
          <DatePicker id="tx-date" bind:value={txDate} />
        </div>
      </div>
    </div>
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div>
        <label for="tx-fee" class="block text-sm text-[var(--text-secondary)]">Fee</label>
        <div class="mt-1.5 flex items-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 focus-within:border-[var(--accent)]">
          <span class="mr-2 shrink-0 text-xs font-medium text-[var(--text-muted)]">{currencySymbol}</span>
          <input
            id="tx-fee"
            type="text"
            inputmode="decimal"
            value={txFee}
            oninput={(e) => {
              txQtyManual = false;
              txFee = formatInputAmount((e.currentTarget as HTMLInputElement).value);
              recalcTxQty();
            }}
            required
            placeholder={activeCurrency === "IDR" ? "100.000" : "100.00"}
            class="w-full min-w-0 bg-transparent text-sm tabular-nums text-[var(--text-primary)] focus:outline-none"
          />
        </div>
      </div>
      <div>
        <label for="tx-price" class="block text-sm text-[var(--text-secondary)]">Price</label>
        <div class="mt-1.5 flex items-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 focus-within:border-[var(--accent)]">
          <span class="mr-2 shrink-0 text-xs font-medium text-[var(--text-muted)]">{currencySymbol}</span>
          <input
            id="tx-price"
            type="text"
            inputmode="decimal"
            value={txPrice}
            oninput={(e) => {
              txQtyManual = false;
              txPrice = formatInputAmount((e.currentTarget as HTMLInputElement).value);
              recalcTxQty();
            }}
            required
            placeholder="0"
            class="w-full min-w-0 bg-transparent text-sm tabular-nums text-[var(--text-primary)] focus:outline-none"
          />
        </div>
      </div>
    </div>
    <div>
      <label for="tx-qty" class="block text-sm text-[var(--text-secondary)]">Quantity acquired</label>
      <div class="mt-1.5 flex items-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 focus-within:border-[var(--accent)]">
        <span class="mr-2 shrink-0 text-xs font-medium text-[var(--text-muted)]">{selectedInst?.symbol ?? ""}</span>
        <input
          id="tx-qty"
          type="text"
          inputmode="decimal"
          value={txQty}
          oninput={(e) => {
            txQtyManual = true;
            txQty = (e.currentTarget as HTMLInputElement).value;
          }}
          required
          placeholder="Auto-calculated from Fee ÷ Price"
          class="w-full min-w-0 bg-transparent text-sm tabular-nums text-[var(--text-primary)] focus:outline-none"
        />
      </div>
    </div>
    <div>
      <label for="tx-notes" class="block text-sm text-[var(--text-secondary)]">Notes</label>
      <textarea
        id="tx-notes"
        rows={3}
        bind:value={txNotes}
        placeholder="Additional notes (optional)"
        class="mt-1.5 w-full resize-y rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
      ></textarea>
    </div>
    <div class="flex justify-end gap-2.5 border-t border-[var(--border-hairline)] pt-4">
      <button
        type="button"
        onclick={() => (showTxModal = false)}
        class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={$saveTxMut.isPending}
        class="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {$saveTxMut.isPending ? "Saving..." : "Save transaction"}
      </button>
    </div>
  </form>
</Modal>

<ConfirmDeleteModal
  open={deleteTarget !== null}
  message={`Are you sure you want to delete "${deleteTarget?.label ?? ""}"?`}
  isLoading={$deleteMut.isPending}
  oncancel={() => (deleteTarget = null)}
  onconfirm={() => deleteTarget && $deleteMut.mutate(deleteTarget)}
/>
