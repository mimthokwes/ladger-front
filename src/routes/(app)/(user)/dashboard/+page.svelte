<script lang="ts">
  import { createQuery } from "@tanstack/svelte-query";
  import { api } from "$lib/api";
  import { formatCurrency, formatDate } from "$lib/utils/format";
  import LineChart from "$lib/components/LineChart.svelte";
  import EmptyState from "$lib/components/EmptyState.svelte";
  import KpiGroup from "$lib/components/KpiGroup.svelte";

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

  interface HealthObligation {
    id: number;
    title: string;
    isCompleted: boolean;
  }

  interface DocItem {
    id: number;
    title: string;
    category: string;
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

  const obligationsQ = createQuery({
    queryKey: ["health", "obligations"],
    queryFn: async () => (await api.get<{ obligations: HealthObligation[] }>("/health/obligations")).data.obligations,
  });

  const docsQ = createQuery({
    queryKey: ["documents"],
    queryFn: async () => (await api.get<{ items: DocItem[]; total: number }>("/documents")).data,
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

  const doneHabits = $derived(($obligationsQ.data ?? []).filter((o) => o.isCompleted).length);
  const totalHabits = $derived(($obligationsQ.data ?? []).length);
</script>

<div class="space-y-6">
  <div class="flex flex-wrap items-center justify-between gap-4">
    <div>
      <h1 class="text-xl font-semibold text-[var(--text-primary)]">Ringkasan</h1>
      <p class="mt-1 text-sm text-[var(--text-muted)]">Gambaran kekayaan, transaksi investasi, kesehatan, dan dokumen.</p>
    </div>

    <!-- Compact Lime Daily Brief Strip -->
    <div class="flex items-center gap-3 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-medium text-[var(--accent-ink)]">
      <span class="rounded bg-[var(--accent-ink)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent)]">Brief</span>
      <span>
        {($categoriesQ.data ?? []).length} pos aset • {doneHabits}/{totalHabits} kebiasaan selesai • {$docsQ.data?.total ?? ($docsQ.data?.items ?? []).length} dokumen
      </span>
    </div>
  </div>

  <!-- Stat Row (4 Cross-Module KPIs matching Figma) -->
  <KpiGroup
    mobileVariant="spotlight"
    items={[
      {
        label: "Total kekayaan",
        shortLabel: "Kekayaan",
        value: $categoriesQ.isPending ? "..." : formatCurrency(totalWealth),
        badge: `${($categoriesQ.data ?? []).length} kategori`,
        tone: "gain",
        href: "/wealth",
      },
      {
        label: "Snapshot tersimpan",
        shortLabel: "Snapshot",
        value: $snapshotsQ.isPending ? "..." : String(($snapshotsQ.data ?? []).length),
        badge: "Bulanan",
        tone: "gain",
        href: "/wealth",
      },
      {
        label: "Berat & BMI",
        shortLabel: "Berat",
        value: $healthQ.isPending ? "..." : $healthQ.data ? `${$healthQ.data.weightKg} kg` : "-",
        badge: $healthQ.data ? `BMI ${$healthQ.data.bmiEvaluation.bmi}` : "Belum diatur",
        tone: "lime",
        href: "/health",
      },
      {
        label: "Brankas dokumen",
        shortLabel: "Dokumen",
        value: $docsQ.isPending ? "..." : `${$docsQ.data?.total ?? ($docsQ.data?.items ?? []).length} files`,
        badge: "AES-256",
        tone: "gain",
        href: "/documents",
      },
    ]}
  />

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
        <LineChart labels={chartLabels} values={chartValues} label="Total Kekayaan" heightClass="h-52 sm:h-64" />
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

  <!-- Bottom 3-Column Bento Row matching 0. Beranda -->
  <div class="grid gap-6 lg:grid-cols-3">
    <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4">
      <div class="rounded-lg bg-[var(--accent)] px-3.5 py-2.5 text-[var(--accent-ink)]">
        <span class="inline-block rounded bg-[var(--accent-ink)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent)]">Daily brief</span>
        <p class="mt-2 text-sm font-semibold leading-snug">
          {($categoriesQ.data ?? []).length} kategori kekayaan aktif, {doneHabits}/{totalHabits} kebiasaan selesai, dan {$docsQ.data?.total ?? ($docsQ.data?.items ?? []).length} dokumen terenkripsi.
        </p>
      </div>
      <div class="flex items-center justify-between text-xs text-[var(--text-muted)]">
        <span>Sinkronisasi BRImo & SeaBank: Planned</span>
        <a href="/settings" class="text-[var(--accent)] hover:underline">Atur →</a>
      </div>
    </div>

    <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
      <div class="mb-3 flex items-center justify-between">
        <h2 class="text-sm font-medium text-[var(--text-primary)]">Health & obligations</h2>
        <a href="/health" class="text-xs text-[var(--accent)] hover:underline">Semua</a>
      </div>
      {#if ($obligationsQ.data ?? []).length === 0}
        <p class="text-xs text-[var(--text-muted)]">Belum ada checklist kebiasaan.</p>
      {:else}
        <div class="space-y-2">
          {#each ($obligationsQ.data ?? []).slice(0, 3) as ob}
            <div class="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2">
              <span class="truncate text-xs font-medium text-[var(--text-primary)]">{ob.title}</span>
              <span class="shrink-0 rounded px-2 py-0.5 font-mono text-[10px] font-medium {ob.isCompleted ? 'bg-[var(--positive-subtle)] text-[var(--positive)]' : 'bg-[var(--warning-subtle)] text-[var(--warning)]'}">
                {ob.isCompleted ? "Done" : "Pending"}
              </span>
            </div>
          {/each}
        </div>
      {/if}
    </div>

    <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
      <div class="mb-3 flex items-center justify-between">
        <h2 class="text-sm font-medium text-[var(--text-primary)]">Dokumen terbaru</h2>
        <a href="/documents" class="text-xs text-[var(--accent)] hover:underline">Brankas</a>
      </div>
      {#if ($docsQ.data?.items ?? []).length === 0}
        <p class="text-xs text-[var(--text-muted)]">Belum ada dokumen tersimpan.</p>
      {:else}
        <div class="space-y-2">
          {#each ($docsQ.data?.items ?? []).slice(0, 3) as doc}
            <div class="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2">
              <span class="truncate text-xs font-medium text-[var(--text-primary)]">{doc.title}</span>
              <span class="shrink-0 rounded px-2 py-0.5 font-mono text-[10px] font-medium bg-[var(--positive-subtle)] text-[var(--positive)]">
                {doc.category}
              </span>
            </div>
          {/each}
        </div>
      {/if}
    </div>
  </div>
</div>
