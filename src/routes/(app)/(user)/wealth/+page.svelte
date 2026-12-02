<script lang="ts">
  import { createQuery, createMutation, useQueryClient } from "@tanstack/svelte-query";
  import { api } from "$lib/api";
  import { extractErrorMessage } from "$lib/errors";
  import { formatCurrency, formatDate } from "$lib/utils/format";
  import { toast } from "$lib/stores/toast.svelte";
  import Modal from "$lib/components/Modal.svelte";
  import ConfirmDeleteModal from "$lib/components/ConfirmDeleteModal.svelte";
  import EmptyState from "$lib/components/EmptyState.svelte";
  import LineChart from "$lib/components/LineChart.svelte";
  import BarChart from "$lib/components/BarChart.svelte";
  import DonutChart, { type DonutSlice } from "$lib/components/DonutChart.svelte";
  import KpiGroup from "$lib/components/KpiGroup.svelte";
  import { Plus, Trash2, Camera } from "lucide-svelte";

  interface WealthCategory {
    id: number;
    name: string;
    type: string;
    sortOrder: number;
    currentAmount: string;
  }

  interface WealthSnapshot {
    id: number;
    period: string;
    items: Array<{ id: number; categoryId: number; amount: string; category: WealthCategory }>;
  }

  const queryClient = useQueryClient();

  const categoriesQ = createQuery({
    queryKey: ["wealth", "categories"],
    queryFn: async () => (await api.get<{ categories: WealthCategory[] }>("/wealth/categories")).data.categories,
  });

  const snapshotsQ = createQuery({
    queryKey: ["wealth", "snapshots"],
    queryFn: async () => (await api.get<{ snapshots: WealthSnapshot[] }>("/wealth/snapshots")).data.snapshots,
  });

  let showCreateModal = $state(false);
  let newName = $state("");
  let newType = $state("cash");
  let newAmount = $state<number>(0);

  let editingAmountId = $state<number | null>(null);
  let editingAmountValue = $state<number>(0);

  let deleteTarget = $state<{ kind: "category" | "snapshot"; id: number; name: string } | null>(null);

  const createCategoryMut = createMutation({
    mutationFn: async () =>
      api.post("/wealth/categories", {
        name: newName,
        type: newType,
        currentAmount: Number(newAmount) || 0,
        sortOrder: ($categoriesQ.data?.length ?? 0) + 1,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wealth", "categories"] });
      toast.success("Category added");
      showCreateModal = false;
      newName = "";
      newAmount = 0;
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const updateAmountMut = createMutation({
    mutationFn: async ({ id, amount }: { id: number; amount: number }) =>
      api.patch(`/wealth/categories/${id}/amount`, { amount }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wealth", "categories"] });
      toast.success("Amount updated");
      editingAmountId = null;
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const createSnapshotMut = createMutation({
    mutationFn: async () => {
      const cats = $categoriesQ.data ?? [];
      const period = new Date().toISOString().slice(0, 10);
      return api.post("/wealth/snapshots", {
        period,
        items: cats.map((c) => ({
          categoryId: c.id,
          amount: parseFloat(c.currentAmount || "0"),
        })),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wealth", "snapshots"] });
      toast.success("Snapshot saved");
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const deleteMut = createMutation({
    mutationFn: async (target: { kind: "category" | "snapshot"; id: number }) =>
      target.kind === "category"
        ? api.delete(`/wealth/categories/${target.id}`)
        : api.delete(`/wealth/snapshots/${target.id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wealth"] });
      toast.success("Deleted successfully");
      deleteTarget = null;
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const totalWealth = $derived(
    ($categoriesQ.data ?? []).reduce((sum, c) => sum + parseFloat(c.currentAmount || "0"), 0)
  );

  const sortedSnapshots = $derived(
    [...($snapshotsQ.data ?? [])].sort((a, b) => a.period.localeCompare(b.period))
  );

  // 5-Color Donut Slices (top 4 categories + Others in white)
  const allocationSlices = $derived.by((): DonutSlice[] => {
    const positives = ($categoriesQ.data ?? [])
      .map((c) => ({ label: c.name, value: Math.max(0, parseFloat(c.currentAmount || "0")) }))
      .filter((c) => c.value > 0)
      .sort((a, b) => b.value - a.value);

    if (positives.length <= 5) return positives;
    const top4 = positives.slice(0, 4);
    const othersSum = positives.slice(4).reduce((s, x) => s + x.value, 0);
    return [...top4, { label: "Others", value: othersSum, color: "#f4f6f5" }];
  });

  interface PaydaySplitItem {
    id: number;
    label: string;
    pct: number;
  }

  const PAYDAY_SALARY_KEY = "ledger_payday_salary";
  const PAYDAY_SPLITS_KEY = "ledger_payday_splits";

  const DEFAULT_SPLITS: PaydaySplitItem[] = [
    { id: 1, label: "Needs", pct: 50 },
    { id: 2, label: "Wants", pct: 30 },
    { id: 3, label: "Save", pct: 20 },
  ];

  function readInitialSalary(): number {
    if (typeof window === "undefined") return 15000000;
    const raw = localStorage.getItem(PAYDAY_SALARY_KEY);
    if (raw === null) return 15000000;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 15000000;
  }

  function readInitialSplits(): PaydaySplitItem[] {
    if (typeof window === "undefined") return DEFAULT_SPLITS;
    try {
      const raw = localStorage.getItem(PAYDAY_SPLITS_KEY);
      if (!raw) return DEFAULT_SPLITS;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return DEFAULT_SPLITS;
      return parsed
        .filter((item) => item && typeof item.label === "string" && Number.isFinite(Number(item.pct)))
        .map((item, idx) => ({
          id: Number(item.id) || idx + 1,
          label: item.label,
          pct: Math.max(0, Number(item.pct)),
        }));
    } catch {
      return DEFAULT_SPLITS;
    }
  }

  function formatDots(value: number): string {
    return value > 0 ? new Intl.NumberFormat("id-ID").format(value) : "";
  }

  let salaryInput = $state<number>(readInitialSalary());
  let paydaySplits = $state<PaydaySplitItem[]>(readInitialSplits());

  $effect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(PAYDAY_SALARY_KEY, String(salaryInput));
      localStorage.setItem(PAYDAY_SPLITS_KEY, JSON.stringify(paydaySplits));
    }
  });

  const totalSplitPct = $derived(
    paydaySplits.reduce((sum, item) => sum + (Number(item.pct) || 0), 0)
  );

  function calcSplitAmount(pct: number): number {
    return Math.round((Number(salaryInput) || 0) * ((Number(pct) || 0) / 100));
  }

  function handleSalaryInput(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const digits = input.value.replace(/\D/g, "");
    const parsed = digits ? Number(digits) : 0;
    salaryInput = parsed;
    input.value = formatDots(parsed);
  }

  function addSplitItem() {
    const nextId = paydaySplits.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    const remaining = Math.max(0, Math.round((100 - totalSplitPct) * 10) / 10);
    paydaySplits = [...paydaySplits, { id: nextId, label: "Pos baru", pct: remaining }];
  }

  function removeSplitItem(id: number) {
    paydaySplits = paydaySplits.filter((item) => item.id !== id);
  }

  const primarySplit = $derived(paydaySplits[0] ?? null);
  const savingsSplit = $derived(
    paydaySplits.length > 1 ? paydaySplits[paydaySplits.length - 1] : (paydaySplits[0] ?? null)
  );

  function parsePeriodParts(period: string): { year: string; monthShort: string; monthYear: string } {
    const clean = period.slice(0, 10);
    const [y, m] = clean.split("-");
    const yearNum = Number(y);
    const monthNum = Number(m);
    if (!yearNum || !monthNum) return { year: clean, monthShort: clean, monthYear: clean };
    const date = new Date(yearNum, monthNum - 1, 1);
    const monthShort = new Intl.DateTimeFormat("id-ID", { month: "short" }).format(date);
    return { year: y, monthShort, monthYear: `${monthShort} ${y}` };
  }

  const snapshotTotals = $derived(
    sortedSnapshots.map((s) => {
      const parts = parsePeriodParts(s.period);
      return {
        id: s.id,
        period: s.period.slice(0, 10),
        monthShort: parts.monthShort,
        monthYear: parts.monthYear,
        total: s.items.reduce((acc, it) => acc + parseFloat(it.amount || "0"), 0),
      };
    })
  );

  const snapshotStats = $derived.by(() => {
    if (snapshotTotals.length === 0) return null;
    const first = snapshotTotals[0];
    const latest = snapshotTotals[snapshotTotals.length - 1];
    const prev = snapshotTotals.length > 1 ? snapshotTotals[snapshotTotals.length - 2] : null;

    const totalGrowth = latest.total - first.total;
    const totalGrowthPct = first.total > 0 ? (totalGrowth / first.total) * 100 : 0;

    const lastDelta = prev ? latest.total - prev.total : 0;
    const lastDeltaPct = prev && prev.total > 0 ? (lastDelta / prev.total) * 100 : 0;

    const peak = snapshotTotals.reduce(
      (best, cur) => (cur.total > best.total ? cur : best),
      snapshotTotals[0]
    );

    const transitions = Math.max(0, snapshotTotals.length - 1);
    const avgMonthlyDelta = transitions > 0 ? totalGrowth / transitions : 0;

    let positiveMonths = 0;
    for (let i = 1; i < snapshotTotals.length; i++) {
      if (snapshotTotals[i].total >= snapshotTotals[i - 1].total) {
        positiveMonths++;
      }
    }
    const consistencyPct = transitions > 0 ? Math.round((positiveMonths / transitions) * 100) : 0;

    const drawdownPct = peak.total > 0 ? ((latest.total - peak.total) / peak.total) * 100 : 0;

    const cats = ($categoriesQ.data ?? [])
      .map((c) => ({ name: c.name, amount: parseFloat(c.currentAmount || "0") }))
      .filter((c) => c.amount > 0)
      .sort((a, b) => b.amount - a.amount);
    const topCat = cats[0] ?? null;
    const topCatShare = topCat && totalWealth > 0 ? (topCat.amount / totalWealth) * 100 : 0;

    return {
      count: snapshotTotals.length,
      firstMonth: first.monthShort,
      latestMonth: latest.monthShort,
      prevMonth: prev?.monthShort ?? null,
      totalGrowthPct,
      lastDeltaPct,
      hasPrev: !!prev,
      peak,
      transitions,
      avgMonthlyDelta,
      positiveMonths,
      consistencyPct,
      drawdownPct,
      topCatName: topCat?.name ?? "-",
      topCatShare,
    };
  });

  function formatSignedPct(val: number): string {
    const sign = val > 0 ? "+" : val < 0 ? "-" : "";
    const formatted = new Intl.NumberFormat("id-ID", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }).format(Math.abs(val));
    return `${sign}${formatted}%`;
  }

  // Feature 3: Aset vs Kewajiban (Debt-to-Asset Ratio)
  const assetLiabilityStats = $derived.by(() => {
    let grossAssets = 0;
    let totalLiabilities = 0;
    let liquidCash = 0;

    for (const c of $categoriesQ.data ?? []) {
      const amt = parseFloat(c.currentAmount || "0");
      if (c.type === "liability" || amt < 0) {
        totalLiabilities += Math.abs(amt);
      } else {
        grossAssets += amt;
        if (c.type === "cash") {
          liquidCash += amt;
        }
      }
    }

    const debtRatio = grossAssets > 0 ? (totalLiabilities / grossAssets) * 100 : 0;
    const assetPct = grossAssets + totalLiabilities > 0
      ? Math.round((grossAssets / (grossAssets + totalLiabilities)) * 100)
      : 100;

    return { grossAssets, totalLiabilities, liquidCash, debtRatio, assetPct };
  });

  // Feature 4: Emergency Fund Runway
  const MONTHLY_EXPENSE_KEY = "ladger.wealth.monthlyExpense";
  function readInitialExpense(): number {
    if (typeof window === "undefined") return 7500000;
    const saved = Number(localStorage.getItem(MONTHLY_EXPENSE_KEY));
    return Number.isFinite(saved) && saved > 0 ? saved : 7500000;
  }

  let monthlyExpense = $state<number>(readInitialExpense());
  $effect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(MONTHLY_EXPENSE_KEY, String(monthlyExpense));
    }
  });

  function handleExpenseInput(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const digits = input.value.replace(/\D/g, "");
    const parsed = digits ? Number(digits) : 0;
    monthlyExpense = parsed;
    input.value = formatDots(parsed);
  }

  const runwayMonths = $derived(
    monthlyExpense > 0 ? assetLiabilityStats.liquidCash / monthlyExpense : 0
  );

  // Feature 1: Perbandingan 2 Snapshot (Snapshot Diff)
  let diffFromId = $state<number | null>(null);
  let diffToId = $state<number | null>(null);

  $effect(() => {
    if (sortedSnapshots.length >= 2) {
      if (diffFromId === null || !sortedSnapshots.some((s) => s.id === diffFromId)) {
        diffFromId = sortedSnapshots[sortedSnapshots.length - 2].id;
      }
      if (diffToId === null || !sortedSnapshots.some((s) => s.id === diffToId)) {
        diffToId = sortedSnapshots[sortedSnapshots.length - 1].id;
      }
    }
  });

  const snapshotDiff = $derived.by(() => {
    if (sortedSnapshots.length < 2 || diffFromId === null || diffToId === null) return null;
    const fromSnap = sortedSnapshots.find((s) => s.id === diffFromId);
    const toSnap = sortedSnapshots.find((s) => s.id === diffToId);
    if (!fromSnap || !toSnap) return null;

    const map = new Map<number, { name: string; from: number; to: number }>();
    for (const it of fromSnap.items) {
      map.set(it.categoryId, {
        name: it.category?.name ?? `Category #${it.categoryId}`,
        from: parseFloat(it.amount || "0"),
        to: 0,
      });
    }
    for (const it of toSnap.items) {
      const existing = map.get(it.categoryId);
      if (existing) {
        existing.to = parseFloat(it.amount || "0");
      } else {
        map.set(it.categoryId, {
          name: it.category?.name ?? `Category #${it.categoryId}`,
          from: 0,
          to: parseFloat(it.amount || "0"),
        });
      }
    }

    const items = [...map.values()]
      .map((row) => ({
        ...row,
        delta: row.to - row.from,
        deltaPct: row.from !== 0 ? ((row.to - row.from) / Math.abs(row.from)) * 100 : null,
      }))
      .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));

    const fromTotal = fromSnap.items.reduce((s, i) => s + parseFloat(i.amount || "0"), 0);
    const toTotal = toSnap.items.reduce((s, i) => s + parseFloat(i.amount || "0"), 0);
    const netDelta = toTotal - fromTotal;
    const netDeltaPct = fromTotal !== 0 ? (netDelta / Math.abs(fromTotal)) * 100 : 0;

    return {
      fromLabel: parsePeriodParts(fromSnap.period).monthYear,
      toLabel: parsePeriodParts(toSnap.period).monthYear,
      netDelta,
      netDeltaPct,
      items,
    };
  });
</script>

<div class="space-y-6">
  <div class="flex flex-wrap items-center justify-between gap-4">
    <div>
      <h1 class="text-xl font-semibold text-[var(--text-primary)]">Wealth</h1>
      <p class="mt-1 text-sm text-[var(--text-muted)]">
        Total saat ini: <span class="font-medium tabular-nums text-[var(--text-primary)]">{formatCurrency(totalWealth)}</span>
      </p>
    </div>

    <div class="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        onclick={() => $createSnapshotMut.mutate()}
        disabled={$createSnapshotMut.isPending || ($categoriesQ.data?.length ?? 0) === 0}
        class="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[var(--border-strong)] px-3.5 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] transition-colors disabled:opacity-50"
      >
        <Camera size={16} strokeWidth={1.5} />
        <span>Save snapshot</span>
      </button>
      <button
        type="button"
        onclick={() => (showCreateModal = true)}
        class="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-sm font-semibold text-[var(--accent-ink)] hover:opacity-90 transition-opacity"
      >
        <Plus size={16} strokeWidth={1.5} />
        <span>Add category</span>
      </button>
    </div>
  </div>

  <!-- Top KPI Row matching Figma -->
  <KpiGroup
    mobileVariant="switcher"
    items={[
      {
        label: "Total net worth",
        shortLabel: "Net worth",
        value: $categoriesQ.isPending ? "..." : formatCurrency(totalWealth),
        badge: `${($categoriesQ.data ?? []).length} pos`,
        tone: "gain",
      },
      {
        label: "Snapshots recorded",
        shortLabel: "Snapshot",
        value: String(sortedSnapshots.length),
        badge: "Monthly",
        tone: "gain",
      },
      {
        label: savingsSplit ? `${savingsSplit.label} (${savingsSplit.pct}%)` : "Savings allocation",
        shortLabel: savingsSplit ? savingsSplit.label : "Savings",
        value: formatCurrency(savingsSplit ? calcSplitAmount(savingsSplit.pct) : 0),
        badge: "Payday split",
        tone: "lime",
      },
      {
        label: primarySplit ? `${primarySplit.label} (${primarySplit.pct}%)` : "Primary allocation",
        shortLabel: primarySplit ? primarySplit.label : "Utama",
        value: formatCurrency(primarySplit ? calcSplitAmount(primarySplit.pct) : 0),
        badge: "Estimasi",
        tone: "warn",
      },
    ]}
  />

  <!-- Visual Bento: Trend Chart + 5-Color Allocation Donut + Compact Lime Insight + Payday Split -->
  <div class="grid gap-6 lg:grid-cols-3">
    <div class="lg:col-span-2 flex flex-col justify-between gap-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
      <div>
        <h2 class="mb-4 text-sm font-medium text-[var(--text-primary)]">Net worth history</h2>
        {#if sortedSnapshots.length > 0}
          <BarChart
            labels={snapshotTotals.map((s) => s.monthYear)}
            series={[
              {
                label: "Total Net Worth",
                values: snapshotTotals.map((s) => s.total),
                color: "#9cf82e",
              },
            ]}
            heightClass="h-56 sm:h-72"
          />
        {:else}
          <EmptyState
            title="No snapshots yet"
            description="Click Save snapshot to start tracking your net worth growth."
          />
        {/if}
      </div>

      {#if snapshotStats}
        <div class="space-y-3 border-t border-[var(--border-hairline)] pt-4">
          <div class="grid gap-3 sm:grid-cols-3">
            <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3">
              <p class="text-[11px] text-[var(--text-muted)]">Pertumbuhan</p>
              <p class="mt-1 font-mono text-base font-semibold tabular-nums {snapshotStats.totalGrowthPct >= 0 ? 'text-[var(--positive)]' : 'text-[var(--danger)]'}">
                {formatSignedPct(snapshotStats.totalGrowthPct)}
              </p>
              <p class="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                dari {snapshotStats.count} bulan ({snapshotStats.firstMonth} → {snapshotStats.latestMonth})
              </p>
            </div>

            <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3">
              <p class="text-[11px] text-[var(--text-muted)]">Latest snapshot change</p>
              {#if snapshotStats.hasPrev}
                <p class="mt-1 font-mono text-base font-semibold tabular-nums {snapshotStats.lastDeltaPct >= 0 ? 'text-[var(--positive)]' : 'text-[var(--danger)]'}">
                  {formatSignedPct(snapshotStats.lastDeltaPct)}
                </p>
                <p class="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                  dari {snapshotStats.prevMonth}
                </p>
              {:else}
                <p class="mt-1 font-mono text-base font-semibold text-[var(--text-primary)]">-</p>
                <p class="mt-0.5 text-[11px] text-[var(--text-muted)]">Butuh min. 2 snapshot</p>
              {/if}
            </div>

            <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3">
              <p class="text-[11px] text-[var(--text-muted)]">Puncak tertinggi (ATH)</p>
              <p class="mt-1 font-mono text-base font-semibold tabular-nums text-[var(--accent)]">
                {formatCurrency(snapshotStats.peak.total)}
              </p>
              <p class="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                Period {snapshotStats.peak.monthYear}
              </p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div class="rounded-md bg-[var(--bg-elevated)] px-3 py-2.5">
              <p class="font-mono text-[10px] text-[var(--text-muted)]">Monthly average</p>
              <p class="mt-0.5 font-mono text-xs font-semibold tabular-nums {snapshotStats.avgMonthlyDelta >= 0 ? 'text-[var(--positive)]' : 'text-[var(--danger)]'}">
                {snapshotStats.avgMonthlyDelta >= 0 ? "+" : "-"}{formatCurrency(Math.abs(snapshotStats.avgMonthlyDelta))}
              </p>
              <p class="mt-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                {snapshotStats.transitions > 0 ? `Across ${snapshotStats.transitions} periods` : "Need 2 snapshots"}
              </p>
            </div>

            <div class="rounded-md bg-[var(--bg-elevated)] px-3 py-2.5">
              <p class="font-mono text-[10px] text-[var(--text-muted)]">Konsistensi naik</p>
              <p class="mt-0.5 font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                {snapshotStats.positiveMonths}/{snapshotStats.transitions} bulan
              </p>
              <p class="mt-0.5 font-mono text-[10px] text-[var(--positive)]">
                {snapshotStats.consistencyPct}% positif
              </p>
            </div>

            <div class="rounded-md bg-[var(--bg-elevated)] px-3 py-2.5">
              <p class="font-mono text-[10px] text-[var(--text-muted)]">Posisi vs ATH</p>
              <p class="mt-0.5 font-mono text-xs font-semibold tabular-nums {snapshotStats.drawdownPct === 0 ? 'text-[var(--accent)]' : 'text-[var(--warning)]'}">
                {snapshotStats.drawdownPct === 0 ? "Di puncak" : formatSignedPct(snapshotStats.drawdownPct)}
              </p>
              <p class="mt-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                {snapshotStats.drawdownPct === 0 ? "Rekor tertinggi baru" : `Dari ${snapshotStats.peak.monthYear}`}
              </p>
            </div>

            <div class="rounded-md bg-[var(--bg-elevated)] px-3 py-2.5">
              <p class="font-mono text-[10px] text-[var(--text-muted)]">Largest asset</p>
              <p class="mt-0.5 truncate font-mono text-xs font-semibold text-[var(--text-primary)]">
                {snapshotStats.topCatName}
              </p>
              <p class="mt-0.5 font-mono text-[10px] text-[var(--accent)]">
                {snapshotStats.topCatShare.toFixed(1)}% dari total
              </p>
            </div>
          </div>
        </div>
      {/if}
    </div>

    <div class="flex flex-col gap-4">
      <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <h2 class="mb-4 text-sm font-medium text-[var(--text-primary)]">Wealth allocation</h2>
        {#if allocationSlices.length > 0}
          <DonutChart
            slices={allocationSlices}
            centerLabel="Total"
            centerValue={formatCurrency(totalWealth)}
          />
        {:else}
          <p class="text-xs text-[var(--text-muted)]">No positive asset categories yet.</p>
        {/if}
      </div>

      <!-- Custom Payday Split Calculator -->
      <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3">
        <div class="flex items-center justify-between gap-2 rounded-lg bg-[var(--accent)] px-3 py-2 text-[var(--accent-ink)]">
          <span class="text-xs font-semibold">Payday split — manage allocation</span>
          <button
            type="button"
            onclick={addSplitItem}
            class="inline-flex items-center gap-1 rounded-md bg-[var(--accent-ink)] px-2 py-1 text-[11px] font-semibold text-[var(--accent)] hover:opacity-90 transition-opacity"
          >
            <Plus size={12} strokeWidth={2} />
            <span>Add</span>
          </button>
        </div>

        <div class="relative">
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-[var(--text-muted)]">Rp</span>
          <input
            type="text"
            inputmode="numeric"
            value={formatDots(salaryInput)}
            oninput={handleSalaryInput}
            placeholder="Monthly income"
            class="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] pl-9 pr-3 py-1.5 font-mono text-xs tabular-nums text-[var(--text-primary)]"
          />
        </div>

        {#if paydaySplits.length === 0}
          <p class="py-2 text-center text-xs text-[var(--text-muted)]">
            No allocation items yet. Click <span class="text-[var(--text-primary)]">Add</span> to create one.
          </p>
        {:else}
          <div class="space-y-2">
            {#each paydaySplits as item (item.id)}
              <div class="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2.5 py-2 sm:flex-nowrap">
                <input
                  type="text"
                  bind:value={item.label}
                  placeholder="Label"
                  aria-label="Allocation label"
                  class="min-w-[100px] flex-1 rounded border border-transparent bg-transparent px-1.5 py-1 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:bg-[var(--bg-canvas)] focus:outline-none"
                />

                <div class="flex items-center rounded border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-1.5 py-1">
                  <input
                    type="number"
                    bind:value={item.pct}
                    min={0}
                    max={100}
                    step="any"
                    aria-label="Allocation percentage"
                    class="w-11 bg-transparent text-right font-mono text-xs tabular-nums text-[var(--text-primary)] focus:outline-none"
                  />
                  <span class="ml-0.5 font-mono text-[11px] text-[var(--text-muted)]">%</span>
                </div>

                <span class="ml-auto shrink-0 text-right font-mono text-[11px] font-medium tabular-nums text-[var(--positive)] sm:ml-0 sm:w-24">
                  {formatCurrency(calcSplitAmount(item.pct))}
                </span>

                <button
                  type="button"
                  onclick={() => removeSplitItem(item.id)}
                  aria-label="Delete item {item.label}"
                  class="shrink-0 rounded p-2 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--danger)] transition-colors"
                >
                  <Trash2 size={14} strokeWidth={1.5} />
                </button>
              </div>
            {/each}
          </div>
        {/if}

        <div class="flex items-center justify-between border-t border-[var(--border-hairline)] pt-2 text-[11px]">
          <span class="text-[var(--text-muted)]">Total allocation</span>
          <span class="font-mono font-medium tabular-nums {totalSplitPct === 100 ? 'text-[var(--positive)]' : 'text-[var(--warning)]'}">
            {totalSplitPct}%{#if totalSplitPct < 100}&nbsp;(kurang {100 - totalSplitPct}%){:else if totalSplitPct > 100}&nbsp;(lebih {totalSplitPct - 100}%){/if}
          </span>
        </div>
      </div>
    </div>
  </div>

  <!-- Aset vs Kewajiban, Emergency Runway & Snapshot Diff -->
  <div class="grid gap-6 lg:grid-cols-3">
    <div class="space-y-4">
      <!-- Aset vs Kewajiban -->
      <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3.5">
        <div class="flex items-center justify-between gap-2">
          <h2 class="text-sm font-medium text-[var(--text-primary)]">Assets vs Liabilities</h2>
          <span
            class="rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold {assetLiabilityStats.debtRatio < 30
              ? 'bg-[var(--positive-subtle)] text-[var(--positive)]'
              : assetLiabilityStats.debtRatio <= 50
                ? 'bg-[var(--warning-subtle)] text-[var(--warning)]'
                : 'bg-[var(--danger-subtle)] text-[var(--danger)]'}"
          >
            Debt ratio {assetLiabilityStats.debtRatio.toFixed(1)}%
          </span>
        </div>

        <div class="h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-hairline)] flex">
          <div class="h-full bg-[var(--accent)]" style="width: {assetLiabilityStats.assetPct}%"></div>
          <div class="h-full bg-[var(--danger)]" style="width: {100 - assetLiabilityStats.assetPct}%"></div>
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2.5">
            <p class="text-[10px] text-[var(--text-muted)]">Gross assets</p>
            <p class="mt-0.5 font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
              {formatCurrency(assetLiabilityStats.grossAssets)}
            </p>
          </div>
          <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2.5">
            <p class="text-[10px] text-[var(--text-muted)]">Total liabilities</p>
            <p class="mt-0.5 font-mono text-xs font-semibold tabular-nums {assetLiabilityStats.totalLiabilities > 0 ? 'text-[var(--danger)]' : 'text-[var(--text-secondary)]'}">
              {formatCurrency(assetLiabilityStats.totalLiabilities)}
            </p>
          </div>
        </div>
      </div>

      <!-- Ketahanan Dana Darurat (Emergency Runway) -->
      <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3.5">
        <div class="flex items-center justify-between gap-2">
          <div>
            <h2 class="text-sm font-medium text-[var(--text-primary)]">Emergency fund runway</h2>
            <p class="mt-0.5 text-[11px] text-[var(--text-muted)]">From total liquid cash / bank</p>
          </div>
          <span
            class="rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums {runwayMonths >= 6
              ? 'bg-[var(--positive-subtle)] text-[var(--positive)]'
              : runwayMonths >= 3
                ? 'bg-[var(--warning-subtle)] text-[var(--warning)]'
                : 'bg-[var(--danger-subtle)] text-[var(--danger)]'}"
          >
            {runwayMonths.toFixed(1)} bln
          </span>
        </div>

        <div>
          <div class="flex items-center justify-between text-[11px]">
            <label for="runway-exp" class="text-[var(--text-secondary)]">Pengeluaran / bulan</label>
            {#if primarySplit}
              <button
                type="button"
                onclick={() => (monthlyExpense = calcSplitAmount(primarySplit.pct))}
                class="text-[10px] font-medium text-[var(--accent)] hover:underline"
              >
                Pakai {primarySplit.label}
              </button>
            {/if}
          </div>
          <div class="relative mt-1">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-[var(--text-muted)]">Rp</span>
            <input
              id="runway-exp"
              type="text"
              inputmode="numeric"
              value={formatDots(monthlyExpense)}
              oninput={handleExpenseInput}
              placeholder="7.500.000"
              class="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] pl-9 pr-3 py-2 font-mono text-xs tabular-nums text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none transition-colors"
            />
          </div>
        </div>

        <div class="flex items-center justify-between border-t border-[var(--border-hairline)] pt-2.5 text-[11px]">
          <span class="text-[var(--text-muted)]">Total liquid cash</span>
          <span class="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
            {formatCurrency(assetLiabilityStats.liquidCash)}
          </span>
        </div>
      </div>
    </div>

    <!-- Perbandingan Snapshot (Snapshot Diff) -->
    <div class="lg:col-span-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-sm font-medium text-[var(--text-primary)]">Snapshot comparison</h2>
          <p class="mt-0.5 text-[11px] text-[var(--text-muted)]">Compare category changes between two periods</p>
        </div>

        {#if sortedSnapshots.length >= 2}
          <div class="flex flex-wrap items-center gap-2">
            <select
              bind:value={diffFromId}
              aria-label="Base snapshot"
              class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              {#each sortedSnapshots as snap}
                <option value={snap.id}>{parsePeriodParts(snap.period).monthYear}</option>
              {/each}
            </select>
            <span class="text-xs text-[var(--text-muted)]">→</span>
            <select
              bind:value={diffToId}
              aria-label="Comparison snapshot"
              class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              {#each sortedSnapshots as snap}
                <option value={snap.id}>{parsePeriodParts(snap.period).monthYear}</option>
              {/each}
            </select>
          </div>
        {/if}
      </div>

      {#if !snapshotDiff}
        <EmptyState
          title="Butuh minimal 2 snapshot"
          description="Save at least two monthly snapshots to compare category changes."
        />
      {:else}
        <div class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2.5">
          <span class="text-xs text-[var(--text-secondary)]">
            Selisih bersih ({snapshotDiff.fromLabel} → {snapshotDiff.toLabel})
          </span>
          <div class="flex items-center gap-2 font-mono text-xs font-semibold tabular-nums">
            <span class={snapshotDiff.netDelta >= 0 ? "text-[var(--positive)]" : "text-[var(--danger)]"}>
              {snapshotDiff.netDelta >= 0 ? "+" : "-"}{formatCurrency(Math.abs(snapshotDiff.netDelta))}
            </span>
            <span class="rounded px-1.5 py-0.5 text-[10px] {snapshotDiff.netDelta >= 0 ? 'bg-[var(--positive-subtle)] text-[var(--positive)]' : 'bg-[var(--danger-subtle)] text-[var(--danger)]'}">
              {formatSignedPct(snapshotDiff.netDeltaPct)}
            </span>
          </div>
        </div>

        <div class="divide-y divide-[var(--border-hairline)]">
          {#each snapshotDiff.items as item}
            <div class="flex items-center justify-between gap-3 py-2.5 text-xs">
              <div class="min-w-0">
                <p class="truncate font-medium text-[var(--text-primary)]">{item.name}</p>
                <p class="mt-0.5 font-mono text-[10px] tabular-nums text-[var(--text-muted)]">
                  {formatCurrency(item.from)} → {formatCurrency(item.to)}
                </p>
              </div>
              <div class="shrink-0 text-right font-mono tabular-nums">
                <p class="font-semibold {item.delta > 0 ? 'text-[var(--positive)]' : item.delta < 0 ? 'text-[var(--danger)]' : 'text-[var(--text-muted)]'}">
                  {item.delta > 0 ? "+" : item.delta < 0 ? "-" : ""}{formatCurrency(Math.abs(item.delta))}
                </p>
                {#if item.deltaPct !== null}
                  <p class="text-[10px] text-[var(--text-muted)]">{formatSignedPct(item.deltaPct)}</p>
                {/if}
              </div>
            </div>
          {/each}
        </div>
      {/if}
    </div>
  </div>

  <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
    <div class="border-b border-[var(--border-hairline)] px-5 py-3.5">
      <h2 class="text-sm font-medium text-[var(--text-primary)]">Category list</h2>
    </div>

    {#if $categoriesQ.isPending}
      <p class="p-5 text-sm text-[var(--text-muted)]">Loading categories...</p>
    {:else if ($categoriesQ.data ?? []).length === 0}
      <div class="p-5">
        <EmptyState title="No categories yet" description="Add cash accounts, savings, investments, or other assets." />
      </div>
    {:else}
      <div class="divide-y divide-[var(--border-hairline)]">
        {#each $categoriesQ.data ?? [] as cat (cat.id)}
          <div class="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
            <div>
              <p class="text-sm font-medium text-[var(--text-primary)]">{cat.name}</p>
              <p class="text-xs text-[var(--text-muted)]">{cat.type}</p>
            </div>

            <div class="flex items-center gap-3">
              {#if editingAmountId === cat.id}
                <form
                  onsubmit={(e) => {
                    e.preventDefault();
                    $updateAmountMut.mutate({ id: cat.id, amount: Number(editingAmountValue) });
                  }}
                  class="flex w-full flex-wrap items-center gap-2 sm:w-auto"
                >
                  <input
                    type="number"
                    step="any"
                    bind:value={editingAmountValue}
                    class="min-w-0 flex-1 sm:w-36 sm:flex-none rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-right text-sm tabular-nums text-[var(--text-primary)]"
                  />
                  <button
                    type="submit"
                    class="rounded-md bg-[var(--text-primary)] px-2.5 py-1 text-xs font-medium text-[#0d0e11]"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onclick={() => (editingAmountId = null)}
                    class="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    Cancel
                  </button>
                </form>
              {:else}
                <button
                  type="button"
                  onclick={() => {
                    editingAmountId = cat.id;
                    editingAmountValue = parseFloat(cat.currentAmount || "0");
                  }}
                  class="text-sm font-medium tabular-nums text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors"
                >
                  {formatCurrency(cat.currentAmount)}
                </button>
              {/if}

              <button
                type="button"
                onclick={() => (deleteTarget = { kind: "category", id: cat.id, name: cat.name })}
                class="rounded p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--danger)] transition-colors"
                aria-label="Delete category"
              >
                <Trash2 size={15} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        {/each}
      </div>
    {/if}
  </div>

  {#if ($snapshotsQ.data ?? []).length > 0}
    <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <div class="border-b border-[var(--border-hairline)] px-5 py-3.5">
        <h2 class="text-sm font-medium text-[var(--text-primary)]">Monthly snapshots</h2>
      </div>
      <div class="divide-y divide-[var(--border-hairline)]">
        {#each $snapshotsQ.data ?? [] as snap (snap.id)}
          {@const snapTotal = snap.items.reduce((s, i) => s + parseFloat(i.amount || "0"), 0)}
          <div class="flex items-center justify-between px-5 py-3.5">
            <div>
              <p class="text-sm font-medium text-[var(--text-primary)]">{formatDate(snap.period)}</p>
              <p class="text-xs text-[var(--text-muted)]">{snap.items.length} item</p>
            </div>
            <div class="flex items-center gap-4">
              <span class="text-sm font-medium tabular-nums text-[var(--text-primary)]">
                {formatCurrency(snapTotal)}
              </span>
              <button
                type="button"
                onclick={() =>
                  (deleteTarget = { kind: "snapshot", id: snap.id, name: formatDate(snap.period) })}
                class="rounded p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--danger)] transition-colors"
                aria-label="Delete snapshot"
              >
                <Trash2 size={15} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        {/each}
      </div>
    </div>
  {/if}
</div>

<Modal open={showCreateModal} title="Add wealth category" onclose={() => (showCreateModal = false)}>
  <form
    onsubmit={(e) => {
      e.preventDefault();
      $createCategoryMut.mutate();
    }}
    class="space-y-4"
  >
    <div>
      <label for="cat-name" class="block text-xs font-medium text-[var(--text-secondary)]">Category name</label>
      <input
        id="cat-name"
        type="text"
        bind:value={newName}
        required
        placeholder="Misal: Rekening BCA"
        class="mt-1.5 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none transition-colors"
      />
    </div>

    <div>
      <span class="block text-xs font-medium text-[var(--text-secondary)]">Asset type</span>
      <div class="mt-1.5 grid grid-cols-3 gap-2">
        {#each [
          ["cash", "Cash / Bank"],
          ["investment", "Investment"],
          ["property", "Property"],
          ["liability", "Liability"],
          ["other", "Other"],
        ] as [val, label]}
          <button
            type="button"
            onclick={() => (newType = val)}
            class="rounded-lg px-3 py-2 text-xs font-medium transition-colors {newType === val
              ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
              : 'border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'}"
          >
            {label}
          </button>
        {/each}
      </div>
    </div>

    <div>
      <label for="cat-amt" class="block text-xs font-medium text-[var(--text-secondary)]">Initial amount (IDR)</label>
      <div class="relative mt-1.5">
        <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-xs text-[var(--text-muted)]">Rp</span>
        <input
          id="cat-amt"
          type="number"
          step="any"
          bind:value={newAmount}
          placeholder="0"
          class="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] pl-9 pr-3.5 py-2.5 font-mono text-sm tabular-nums text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none transition-colors"
        />
      </div>
    </div>

    <div class="flex justify-end gap-2.5 border-t border-[var(--border-hairline)] pt-4">
      <button
        type="button"
        onclick={() => (showCreateModal = false)}
        class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={$createCategoryMut.isPending}
        class="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {$createCategoryMut.isPending ? "Saving..." : "Save category"}
      </button>
    </div>
  </form>
</Modal>

<ConfirmDeleteModal
  open={deleteTarget !== null}
  message={`Are you sure you want to delete "${deleteTarget?.name ?? ""}"?`}
  isLoading={$deleteMut.isPending}
  oncancel={() => (deleteTarget = null)}
  onconfirm={() => deleteTarget && $deleteMut.mutate(deleteTarget)}
/>
