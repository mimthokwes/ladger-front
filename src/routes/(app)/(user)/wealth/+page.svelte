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
      toast.success("Kategori ditambahkan");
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
      toast.success("Nominal diperbarui");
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
      toast.success("Snapshot tersimpan");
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
      toast.success("Berhasil dihapus");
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

    const recentDeltas = snapshotTotals.slice(-4).map((cur, idx, arr) => {
      const globalIdx = snapshotTotals.length - arr.length + idx;
      const prevItem = globalIdx > 0 ? snapshotTotals[globalIdx - 1] : null;
      const deltaPct =
        prevItem && prevItem.total > 0
          ? ((cur.total - prevItem.total) / prevItem.total) * 100
          : null;
      return {
        monthYear: cur.monthYear,
        total: cur.total,
        deltaPct,
        prevMonth: prevItem?.monthShort ?? null,
      };
    });

    return {
      count: snapshotTotals.length,
      firstMonth: first.monthShort,
      latestMonth: latest.monthShort,
      prevMonth: prev?.monthShort ?? null,
      totalGrowthPct,
      lastDeltaPct,
      hasPrev: !!prev,
      peak,
      recentDeltas,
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
</script>

<div class="space-y-6">
  <div class="flex flex-wrap items-center justify-between gap-4">
    <div>
      <h1 class="text-xl font-semibold text-[var(--text-primary)]">Kekayaan</h1>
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
        <span>Simpan snapshot</span>
      </button>
      <button
        type="button"
        onclick={() => (showCreateModal = true)}
        class="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-sm font-semibold text-[var(--accent-ink)] hover:opacity-90 transition-opacity"
      >
        <Plus size={16} strokeWidth={1.5} />
        <span>Tambah kategori</span>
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
        label: "Snapshot tercatat",
        shortLabel: "Snapshot",
        value: String(sortedSnapshots.length),
        badge: "Bulanan",
        tone: "gain",
      },
      {
        label: savingsSplit ? `Alokasi ${savingsSplit.label} (${savingsSplit.pct}%)` : "Alokasi tabungan",
        shortLabel: savingsSplit ? savingsSplit.label : "Tabungan",
        value: formatCurrency(savingsSplit ? calcSplitAmount(savingsSplit.pct) : 0),
        badge: "Payday split",
        tone: "lime",
      },
      {
        label: primarySplit ? `${primarySplit.label} (${primarySplit.pct}%)` : "Alokasi utama",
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
        <h2 class="mb-4 text-sm font-medium text-[var(--text-primary)]">Riwayat total kekayaan</h2>
        {#if sortedSnapshots.length > 0}
          <BarChart
            labels={snapshotTotals.map((s) => s.monthYear)}
            series={[
              {
                label: "Total Kekayaan",
                values: snapshotTotals.map((s) => s.total),
                color: "#9cf82e",
              },
            ]}
            heightClass="h-56 sm:h-72"
          />
        {:else}
          <EmptyState
            title="Belum ada snapshot"
            description="Klik Simpan snapshot untuk mulai melacak pertumbuhan kekayaan."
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
              <p class="text-[11px] text-[var(--text-muted)]">Perubahan snapshot terakhir</p>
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
                Periode {snapshotStats.peak.monthYear}
              </p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {#each snapshotStats.recentDeltas as item}
              <div class="rounded-md bg-[var(--bg-elevated)] px-2.5 py-2">
                <p class="font-mono text-[10px] text-[var(--text-muted)]">{item.monthYear}</p>
                <p class="mt-0.5 font-mono text-xs font-medium tabular-nums text-[var(--text-primary)]">
                  {formatCurrency(item.total)}
                </p>
                {#if item.deltaPct !== null}
                  <p class="font-mono text-[10px] tabular-nums {item.deltaPct >= 0 ? 'text-[var(--positive)]' : 'text-[var(--danger)]'}">
                    {formatSignedPct(item.deltaPct)} dari {item.prevMonth}
                  </p>
                {:else}
                  <p class="font-mono text-[10px] text-[var(--text-muted)]">Baseline</p>
                {/if}
              </div>
            {/each}
          </div>
        </div>
      {/if}
    </div>

    <div class="flex flex-col gap-4">
      <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <h2 class="mb-4 text-sm font-medium text-[var(--text-primary)]">Alokasi kekayaan</h2>
        {#if allocationSlices.length > 0}
          <DonutChart
            slices={allocationSlices}
            centerLabel="Total"
            centerValue={formatCurrency(totalWealth)}
          />
        {:else}
          <p class="text-xs text-[var(--text-muted)]">Belum ada kategori bernilai positif.</p>
        {/if}
      </div>

      <!-- Custom Payday Split Calculator -->
      <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3">
        <div class="flex items-center justify-between gap-2 rounded-lg bg-[var(--accent)] px-3 py-2 text-[var(--accent-ink)]">
          <span class="text-xs font-semibold">Payday split — atur alokasi</span>
          <button
            type="button"
            onclick={addSplitItem}
            class="inline-flex items-center gap-1 rounded-md bg-[var(--accent-ink)] px-2 py-1 text-[11px] font-semibold text-[var(--accent)] hover:opacity-90 transition-opacity"
          >
            <Plus size={12} strokeWidth={2} />
            <span>Tambah</span>
          </button>
        </div>

        <div class="relative">
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-[var(--text-muted)]">Rp</span>
          <input
            type="text"
            inputmode="numeric"
            value={formatDots(salaryInput)}
            oninput={handleSalaryInput}
            placeholder="Nominal pemasukan"
            class="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] pl-9 pr-3 py-1.5 font-mono text-xs tabular-nums text-[var(--text-primary)]"
          />
        </div>

        {#if paydaySplits.length === 0}
          <p class="py-2 text-center text-xs text-[var(--text-muted)]">
            Belum ada pos alokasi. Klik <span class="text-[var(--text-primary)]">Tambah</span> untuk membuat.
          </p>
        {:else}
          <div class="space-y-2">
            {#each paydaySplits as item (item.id)}
              <div class="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2.5 py-2 sm:flex-nowrap">
                <input
                  type="text"
                  bind:value={item.label}
                  placeholder="Label"
                  aria-label="Label alokasi"
                  class="min-w-[100px] flex-1 rounded border border-transparent bg-transparent px-1.5 py-1 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:bg-[var(--bg-canvas)] focus:outline-none"
                />

                <div class="flex items-center rounded border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-1.5 py-1">
                  <input
                    type="number"
                    bind:value={item.pct}
                    min={0}
                    max={100}
                    step="any"
                    aria-label="Persentase alokasi"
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
                  aria-label="Hapus pos {item.label}"
                  class="shrink-0 rounded p-2 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--danger)] transition-colors"
                >
                  <Trash2 size={14} strokeWidth={1.5} />
                </button>
              </div>
            {/each}
          </div>
        {/if}

        <div class="flex items-center justify-between border-t border-[var(--border-hairline)] pt-2 text-[11px]">
          <span class="text-[var(--text-muted)]">Total alokasi</span>
          <span class="font-mono font-medium tabular-nums {totalSplitPct === 100 ? 'text-[var(--positive)]' : 'text-[var(--warning)]'}">
            {totalSplitPct}%{#if totalSplitPct < 100}&nbsp;(kurang {100 - totalSplitPct}%){:else if totalSplitPct > 100}&nbsp;(lebih {totalSplitPct - 100}%){/if}
          </span>
        </div>
      </div>
    </div>
  </div>

  <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
    <div class="border-b border-[var(--border-hairline)] px-5 py-3.5">
      <h2 class="text-sm font-medium text-[var(--text-primary)]">Daftar kategori</h2>
    </div>

    {#if $categoriesQ.isPending}
      <p class="p-5 text-sm text-[var(--text-muted)]">Memuat kategori...</p>
    {:else if ($categoriesQ.data ?? []).length === 0}
      <div class="p-5">
        <EmptyState title="Belum ada kategori" description="Tambahkan akun kas, tabungan, atau aset lainnya." />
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
                    Simpan
                  </button>
                  <button
                    type="button"
                    onclick={() => (editingAmountId = null)}
                    class="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    Batal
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
                aria-label="Hapus kategori"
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
        <h2 class="text-sm font-medium text-[var(--text-primary)]">Snapshot bulanan</h2>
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
                aria-label="Hapus snapshot"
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

<Modal open={showCreateModal} title="Tambah kategori kekayaan" onclose={() => (showCreateModal = false)}>
  <form
    onsubmit={(e) => {
      e.preventDefault();
      $createCategoryMut.mutate();
    }}
    class="space-y-4"
  >
    <div>
      <label for="cat-name" class="block text-sm text-[var(--text-secondary)]">Nama kategori</label>
      <input
        id="cat-name"
        type="text"
        bind:value={newName}
        required
        placeholder="Misal: Rekening BCA"
        class="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
      />
    </div>
    <div>
      <label for="cat-type" class="block text-sm text-[var(--text-secondary)]">Tipe</label>
      <select
        id="cat-type"
        bind:value={newType}
        class="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
      >
        <option value="cash">Kas / Bank</option>
        <option value="investment">Investasi</option>
        <option value="property">Properti</option>
        <option value="liability">Kewajiban</option>
        <option value="other">Lainnya</option>
      </select>
    </div>
    <div>
      <label for="cat-amt" class="block text-sm text-[var(--text-secondary)]">Nominal awal (IDR)</label>
      <input
        id="cat-amt"
        type="number"
        step="any"
        bind:value={newAmount}
        class="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm tabular-nums text-[var(--text-primary)]"
      />
    </div>
    <div class="flex justify-end gap-3 pt-2">
      <button
        type="button"
        onclick={() => (showCreateModal = false)}
        class="rounded-lg border border-[var(--border-strong)] px-4 py-2 text-sm text-[var(--text-secondary)]"
      >
        Batal
      </button>
      <button
        type="submit"
        disabled={$createCategoryMut.isPending}
        class="rounded-lg bg-[var(--text-primary)] px-4 py-2 text-sm font-medium text-[#0d0e11]"
      >
        {$createCategoryMut.isPending ? "Menyimpan..." : "Simpan"}
      </button>
    </div>
  </form>
</Modal>

<ConfirmDeleteModal
  open={deleteTarget !== null}
  message={`Yakin ingin menghapus "${deleteTarget?.name ?? ""}"?`}
  isLoading={$deleteMut.isPending}
  oncancel={() => (deleteTarget = null)}
  onconfirm={() => deleteTarget && $deleteMut.mutate(deleteTarget)}
/>
