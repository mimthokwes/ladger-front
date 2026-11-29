<script lang="ts">
  import { createQuery } from "@tanstack/svelte-query";
  import { api } from "$lib/api";
  import { formatCurrency, formatDate } from "$lib/utils/format";
  import LineChart from "$lib/components/LineChart.svelte";
  import EmptyState from "$lib/components/EmptyState.svelte";

  interface WealthCategory {
    id: number;
    name: string;
    type: string;
    currentAmount: string;
  }

  interface SnapshotItem {
    amount: string;
  }

  interface WealthSnapshot {
    id: number;
    period: string;
    items: SnapshotItem[];
  }

  interface RecentTx {
    id: number;
    type: "buy" | "sell";
    quantity: string;
    price: string;
    transactionDate: string;
    instrument: { symbol: string; name: string };
  }

  interface HealthProfileResp {
    profile: {
      weightKg: number;
      bmiEvaluation: { bmi: number; label: string };
    };
  }

  const categoriesQ = createQuery({
    queryKey: ["wealth", "categories"],
    queryFn: async () => (await api.get<{ categories: WealthCategory[] }>("/wealth/categories")).data.categories,
  });

  const snapshotsQ = createQuery({
    queryKey: ["wealth", "snapshots"],
    queryFn: async () => (await api.get<{ snapshots: WealthSnapshot[] }>("/wealth/snapshots")).data.snapshots,
  });

  const recentTxQ = createQuery({
    queryKey: ["investment", "recent"],
    queryFn: async () => (await api.get<{ transactions: RecentTx[] }>("/investment/transactions/recent")).data.transactions,
  });

  const healthQ = createQuery({
    queryKey: ["health", "profile"],
    queryFn: async () => (await api.get<HealthProfileResp>("/health/profile")).data.profile,
  });

  const totalWealth = $derived(
    ($categoriesQ.data ?? []).reduce((sum, c) => sum + parseFloat(c.currentAmount || "0"), 0)
  );

  const sortedSnapshots = $derived(
    [...($snapshotsQ.data ?? [])].sort((a, b) => a.period.localeCompare(b.period))
  );

  const chartLabels = $derived(sortedSnapshots.map((s) => s.period.slice(0, 7)));
  const chartValues = $derived(
    sortedSnapshots.map((s) => s.items.reduce((sum, it) => sum + parseFloat(it.amount || "0"), 0))
  );
</script>

<div class="space-y-6">
  <div>
    <h1 class="text-xl font-semibold text-[var(--text-primary)]">Ringkasan</h1>
    <p class="mt-1 text-sm text-[var(--text-muted)]">Gambaran kekayaan, transaksi investasi, dan kondisi kesehatan.</p>
  </div>

  <!-- Stat Row (varying rhythm: 3 compact stats above wide chart) -->
  <div class="grid gap-4 sm:grid-cols-3">
    <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
      <p class="text-sm text-[var(--text-secondary)]">Total kekayaan</p>
      <p class="mt-2 text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
        {$categoriesQ.isPending ? "..." : formatCurrency(totalWealth)}
      </p>
      <p class="mt-1 text-xs text-[var(--text-muted)]">
        {($categoriesQ.data ?? []).length} kategori aktif
      </p>
    </div>

    <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
      <p class="text-sm text-[var(--text-secondary)]">Snapshot tersimpan</p>
      <p class="mt-2 text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
        {$snapshotsQ.isPending ? "..." : ($snapshotsQ.data ?? []).length}
      </p>
      <p class="mt-1 text-xs text-[var(--text-muted)]">Rekam jejak bulanan</p>
    </div>

    <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
      <p class="text-sm text-[var(--text-secondary)]">Berat & BMI</p>
      <p class="mt-2 text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
        {#if $healthQ.isPending}
          ...
        {:else if $healthQ.data}
          {$healthQ.data.weightKg} kg
        {:else}
          -
        {/if}
      </p>
      <p class="mt-1 text-xs text-[var(--text-muted)]">
        {$healthQ.data ? `BMI ${$healthQ.data.bmiEvaluation.bmi} — ${$healthQ.data.bmiEvaluation.label}` : "Belum diatur"}
      </p>
    </div>
  </div>

  <!-- Asymmetric Main Grid: Wide Trend Chart + Narrow Recent Activity -->
  <div class="grid gap-6 lg:grid-cols-3">
    <div class="lg:col-span-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
      <div class="mb-4 flex items-center justify-between">
        <div>
          <h2 class="text-sm font-medium text-[var(--text-primary)]">Tren kekayaan bersih</h2>
          <p class="text-xs text-[var(--text-muted)]">Berdasarkan snapshot bulanan</p>
        </div>
        <a href="/wealth" class="text-xs text-[var(--accent)] hover:underline">Kelola</a>
      </div>

      {#if chartLabels.length > 0}
        <LineChart labels={chartLabels} values={chartValues} label="Total Kekayaan" />
      {:else}
        <EmptyState
          title="Belum ada snapshot"
          description="Buat snapshot pertama di halaman Kekayaan untuk melihat grafik tren."
        />
      {/if}
    </div>

    <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-sm font-medium text-[var(--text-primary)]">Transaksi terakhir</h2>
        <a href="/investment" class="text-xs text-[var(--accent)] hover:underline">Semua</a>
      </div>

      {#if $recentTxQ.isPending}
        <p class="text-sm text-[var(--text-muted)]">Memuat...</p>
      {:else if ($recentTxQ.data ?? []).length === 0}
        <p class="text-sm text-[var(--text-muted)]">Belum ada transaksi investasi.</p>
      {:else}
        <div class="divide-y divide-[var(--border-hairline)]">
          {#each ($recentTxQ.data ?? []).slice(0, 6) as tx}
            <div class="flex items-center justify-between py-2.5">
              <div>
                <p class="text-sm font-medium text-[var(--text-primary)]">
                  {tx.instrument.symbol}
                  <span class="ml-1.5 text-xs font-normal {tx.type === 'buy' ? 'text-[var(--positive)]' : 'text-[var(--danger)]'}">
                    {tx.type === "buy" ? "Beli" : "Jual"}
                  </span>
                </p>
                <p class="text-xs text-[var(--text-muted)]">{formatDate(tx.transactionDate)}</p>
              </div>
              <div class="text-right tabular-nums">
                <p class="text-sm text-[var(--text-primary)]">{parseFloat(tx.quantity)}</p>
                <p class="text-xs text-[var(--text-muted)]">{formatCurrency(tx.price)}</p>
              </div>
            </div>
          {/each}
        </div>
      {/if}
    </div>
  </div>
</div>
