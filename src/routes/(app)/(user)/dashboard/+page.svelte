<script lang="ts">
  import { createQuery } from "@tanstack/svelte-query";
  import { api } from "$lib/api";
  import { formatCurrency, formatDate } from "$lib/utils/format";
  import { getDailyQuote } from "$lib/data/dailyQuotes";
  import { authStore } from "$lib/stores/auth.svelte";
  import LineChart from "$lib/components/LineChart.svelte";
  import EmptyState from "$lib/components/EmptyState.svelte";
  import { ArrowUpRight, CheckCircle2, Circle, Plus } from "lucide-svelte";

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
      targetWeightKg?: number;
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
    expiryDate?: string | null;
  }

  let trendRange = $state<"3M" | "6M" | "1Y">("6M");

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

  const grossAssets = $derived(
    ($categoriesQ.data ?? [])
      .filter((c) => !c.type.toLowerCase().includes("liab") && !c.type.toLowerCase().includes("utang"))
      .reduce((sum, c) => sum + parseFloat(c.currentAmount || "0"), 0)
  );

  const liabilities = $derived(
    ($categoriesQ.data ?? [])
      .filter((c) => c.type.toLowerCase().includes("liab") || c.type.toLowerCase().includes("utang"))
      .reduce((sum, c) => sum + parseFloat(c.currentAmount || "0"), 0)
  );

  const liquidCash = $derived(
    ($categoriesQ.data ?? [])
      .filter((c) => c.type.toLowerCase().includes("cash") || c.type.toLowerCase().includes("bank") || c.type.toLowerCase().includes("kas"))
      .reduce((sum, c) => sum + parseFloat(c.currentAmount || "0"), 0)
  );

  const investmentTotal = $derived(
    ($categoriesQ.data ?? [])
      .filter((c) => c.type.toLowerCase().includes("invest"))
      .reduce((sum, c) => sum + parseFloat(c.currentAmount || "0"), 0)
  );

  const totalWealth = $derived(grossAssets - liabilities);

  const sortedSnapshots = $derived(
    [...($snapshotsQ.data ?? [])].sort((a, b) => a.period.localeCompare(b.period))
  );

  const rangedSnapshots = $derived.by(() => {
    const limit = trendRange === "3M" ? 3 : trendRange === "6M" ? 6 : 12;
    return sortedSnapshots.slice(-limit);
  });

  const chartLabels = $derived(rangedSnapshots.map((s) => s.period.slice(0, 7)));
  const chartValues = $derived(
    rangedSnapshots.map((s) => s.items.reduce((sum, it) => sum + parseFloat(it.amount || "0"), 0))
  );

  const doneHabits = $derived(($obligationsQ.data ?? []).filter((o) => o.isCompleted).length);
  const totalHabits = $derived(($obligationsQ.data ?? []).length);
  const habitRate = $derived(totalHabits > 0 ? Math.round((doneHabits / totalHabits) * 100) : 0);
  const docCount = $derived($docsQ.data?.total ?? ($docsQ.data?.items ?? []).length);

  const dailyQuote = getDailyQuote();
  const todayLabel = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(new Date());
</script>

<div class="space-y-6">
  <!-- Header -->
  <div class="flex flex-wrap items-center justify-between gap-4">
    <div>
      <h1 class="text-xl font-semibold text-[var(--text-primary)]">Home</h1>
      <p class="mt-1 text-sm text-[var(--text-muted)]">
        {authStore.user?.name ? `Good morning, ${authStore.user.name} · ` : ""}Overview across wealth, portfolio, health & vault
      </p>
    </div>

    <div class="flex flex-wrap items-center gap-2.5">
      <div class="flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
        <span class="h-2 w-2 rounded-full bg-[var(--accent)]"></span>
        <span class="font-medium text-[var(--text-primary)]">{todayLabel}</span>
        <span class="text-[var(--text-muted)]">•</span>
        <span>BRImo & SeaBank: Planned</span>
      </div>

      <a
        href="/wealth"
        class="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-ink)] transition hover:opacity-90"
      >
        <Plus size={14} strokeWidth={2.2} />
        Quick log
      </a>
    </div>
  </div>

  <!-- Row 1: Hero Net Worth Card + 3 Compact KPIs -->
  <div class="grid gap-4 lg:grid-cols-12">
    <div class="lg:col-span-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-medium text-[var(--text-secondary)]">Total net worth</span>
          <span class="rounded px-2 py-0.5 text-[11px] font-medium bg-[var(--positive-subtle)] text-[var(--positive)]">
            {($categoriesQ.data ?? []).length} categories
          </span>
        </div>
        <p class="mt-2 text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[var(--text-primary)]">
          {$categoriesQ.isPending ? "..." : formatCurrency(totalWealth)}
        </p>
      </div>

      <div class="mt-5 grid grid-cols-3 gap-3 border-t border-[var(--border-hairline)] pt-4">
        <div>
          <p class="text-[11px] text-[var(--text-muted)]">Gross Assets</p>
          <p class="mt-0.5 text-xs sm:text-sm font-semibold tabular-nums text-[var(--text-primary)]">
            {$categoriesQ.isPending ? "..." : formatCurrency(grossAssets)}
          </p>
        </div>
        <div>
          <p class="text-[11px] text-[var(--text-muted)]">Liabilities</p>
          <p class="mt-0.5 text-xs sm:text-sm font-semibold tabular-nums text-[var(--danger)]">
            {$categoriesQ.isPending ? "..." : formatCurrency(-liabilities)}
          </p>
        </div>
        <div>
          <p class="text-[11px] text-[var(--text-muted)]">Liquid Cash</p>
          <p class="mt-0.5 text-xs sm:text-sm font-semibold tabular-nums text-[var(--positive)]">
            {$categoriesQ.isPending ? "..." : formatCurrency(liquidCash)}
          </p>
        </div>
      </div>
    </div>

    <a
      href="/investment"
      class="lg:col-span-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between transition hover:border-[var(--border-strong)]"
    >
      <div class="flex items-center justify-between">
        <span class="text-xs font-medium text-[var(--text-secondary)]">Investment portfolio</span>
        <ArrowUpRight size={14} class="text-[var(--text-muted)]" />
      </div>
      <div class="mt-3">
        <p class="text-lg font-bold tabular-nums text-[var(--text-primary)]">
          {$categoriesQ.isPending ? "..." : formatCurrency(investmentTotal)}
        </p>
        <span class="mt-2 inline-block rounded px-2 py-0.5 text-[11px] font-medium bg-[var(--positive-subtle)] text-[var(--positive)]">
          Live tracked
        </span>
      </div>
    </a>

    <a
      href="/health"
      class="lg:col-span-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between transition hover:border-[var(--border-strong)]"
    >
      <div class="flex items-center justify-between">
        <span class="text-xs font-medium text-[var(--text-secondary)]">Weight & BMI</span>
        <ArrowUpRight size={14} class="text-[var(--text-muted)]" />
      </div>
      <div class="mt-3">
        <p class="text-lg font-bold tabular-nums text-[var(--text-primary)]">
          {$healthQ.isPending ? "..." : $healthQ.data ? `${$healthQ.data.weightKg} kg` : "-"}
        </p>
        <span class="mt-2 inline-block rounded px-2 py-0.5 text-[11px] font-medium bg-[var(--positive-subtle)] text-[var(--positive)]">
          {$healthQ.data ? `BMI ${$healthQ.data.bmiEvaluation.bmi} · ${$healthQ.data.bmiEvaluation.label}` : "Not set"}
        </span>
      </div>
    </a>

    <a
      href="/documents"
      class="lg:col-span-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between transition hover:border-[var(--border-strong)]"
    >
      <div class="flex items-center justify-between">
        <span class="text-xs font-medium text-[var(--text-secondary)]">Document vault</span>
        <ArrowUpRight size={14} class="text-[var(--text-muted)]" />
      </div>
      <div class="mt-3">
        <p class="text-lg font-bold tabular-nums text-[var(--text-primary)]">
          {$docsQ.isPending ? "..." : `${docCount} files`}
        </p>
        <span class="mt-2 inline-block rounded px-2 py-0.5 text-[11px] font-medium bg-[var(--warning-subtle)] text-[var(--warning)]">
          AES-256-GCM
        </span>
      </div>
    </a>
  </div>

  <!-- Row 2: Wide Net Worth Trend + Recent Transactions -->
  <div class="grid gap-6 lg:grid-cols-3">
    <div class="lg:col-span-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 class="text-sm font-medium text-[var(--text-primary)]">Net worth trend</h2>
          <p class="text-xs text-[var(--text-muted)]">Based on monthly snapshots</p>
        </div>
        <div class="flex items-center gap-2">
          <div class="flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5">
            {#each ["3M", "6M", "1Y"] as r}
              <button
                type="button"
                onclick={() => (trendRange = r as "3M" | "6M" | "1Y")}
                class="rounded-md px-2 py-1 text-[11px] font-medium transition {trendRange === r
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'}"
              >
                {r}
              </button>
            {/each}
          </div>
          <a href="/wealth" class="text-xs font-medium text-[var(--accent-text)] hover:underline">Manage →</a>
        </div>
      </div>

      {#if chartLabels.length > 0}
        <LineChart labels={chartLabels} values={chartValues} label="Total Net Worth" heightClass="h-52 sm:h-60" />
      {:else}
        <EmptyState
          title="No snapshots yet"
          description="Record your first snapshot on the Wealth page to visualize your net worth trend."
        />
      {/if}
    </div>

    <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-sm font-medium text-[var(--text-primary)]">Recent transactions</h2>
        <a href="/investment" class="text-xs font-medium text-[var(--accent-text)] hover:underline">View all →</a>
      </div>

      {#if $recentTxQ.isPending}
        <p class="text-sm text-[var(--text-muted)]">Loading...</p>
      {:else if ($recentTxQ.data ?? []).length === 0}
        <p class="text-sm text-[var(--text-muted)]">No investment transactions yet.</p>
      {:else}
        <div class="space-y-2.5">
          {#each ($recentTxQ.data ?? []).slice(0, 5) as tx}
            <div class="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2.5">
              <div class="flex items-center gap-2.5 min-w-0">
                <span
                  class="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase {tx.type === 'buy'
                    ? 'bg-[var(--positive-subtle)] text-[var(--positive)]'
                    : 'bg-[var(--danger-subtle)] text-[var(--danger)]'}"
                >
                  {tx.type}
                </span>
                <div class="min-w-0">
                  <p class="truncate text-xs font-semibold text-[var(--text-primary)]">{tx.instrument.symbol}</p>
                  <p class="truncate text-[11px] text-[var(--text-muted)]">
                    {parseFloat(tx.quantity)} @ {formatCurrency(tx.price)} · {formatDate(tx.transactionDate)}
                  </p>
                </div>
              </div>
              <p class="shrink-0 text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                {formatCurrency(parseFloat(tx.quantity) * parseFloat(tx.price))}
              </p>
            </div>
          {/each}
        </div>
      {/if}
    </div>
  </div>

  <!-- Row 3: Daily Quote, Health & Habits, Document Vault -->
  <div class="grid gap-6 lg:grid-cols-3">
    <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4">
      <div class="rounded-lg bg-[var(--accent)] px-4 py-4 text-[var(--accent-ink)] space-y-2.5">
        <span class="inline-block rounded bg-[var(--accent-ink)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
          Daily quote
        </span>
        <p class="text-sm font-semibold leading-snug">
          "{dailyQuote.text}"
        </p>
        <p class="text-xs font-medium opacity-80">
          — {dailyQuote.author}
        </p>
      </div>
      <div class="flex items-center justify-between text-xs text-[var(--text-muted)]">
        <span>BRImo & SeaBank sync: Planned</span>
        <a href="/settings" class="font-medium text-[var(--accent-text)] hover:underline">Configure →</a>
      </div>
    </div>

    <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4">
      <div>
        <div class="mb-3 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <h2 class="text-sm font-medium text-[var(--text-primary)]">Health & habits</h2>
            <span class="rounded px-2 py-0.5 text-[10px] font-medium bg-[var(--positive-subtle)] text-[var(--positive)]">
              {doneHabits}/{totalHabits} done
            </span>
          </div>
          <a href="/health" class="text-xs font-medium text-[var(--accent-text)] hover:underline">View all →</a>
        </div>

        {#if ($obligationsQ.data ?? []).length === 0}
          <p class="text-xs text-[var(--text-muted)]">No habit checklist yet.</p>
        {:else}
          <div class="space-y-2">
            {#each ($obligationsQ.data ?? []).slice(0, 3) as ob}
              <div class="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2">
                <div class="flex items-center gap-2 min-w-0">
                  {#if ob.isCompleted}
                    <CheckCircle2 size={14} class="shrink-0 text-[var(--positive)]" />
                  {:else}
                    <Circle size={14} class="shrink-0 text-[var(--text-muted)]" />
                  {/if}
                  <span class="truncate text-xs font-medium text-[var(--text-primary)]">{ob.title}</span>
                </div>
                <span class="shrink-0 rounded px-2 py-0.5 font-mono text-[10px] font-medium {ob.isCompleted ? 'bg-[var(--positive-subtle)] text-[var(--positive)]' : 'bg-[var(--warning-subtle)] text-[var(--warning)]'}">
                  {ob.isCompleted ? "Done" : "Pending"}
                </span>
              </div>
            {/each}
          </div>
        {/if}
      </div>

      <div>
        <div class="mb-1.5 flex items-center justify-between text-xs">
          <span class="text-[var(--text-muted)]">Completion rate</span>
          <span class="font-semibold tabular-nums text-[var(--text-primary)]">{habitRate}%</span>
        </div>
        <div class="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
          <div class="h-full rounded-full bg-[var(--accent)] transition-all" style="width: {habitRate}%"></div>
        </div>
      </div>
    </div>

    <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
      <div class="mb-3 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <h2 class="text-sm font-medium text-[var(--text-primary)]">Document vault</h2>
          <span class="rounded px-1.5 py-0.5 font-mono text-[10px] font-medium bg-[var(--bg-elevated)] text-[var(--text-muted)]">
            AES-256-GCM
          </span>
        </div>
        <a href="/documents" class="text-xs font-medium text-[var(--accent-text)] hover:underline">Vault →</a>
      </div>
      {#if ($docsQ.data?.items ?? []).length === 0}
        <p class="text-xs text-[var(--text-muted)]">No documents stored yet.</p>
      {:else}
        <div class="space-y-2">
          {#each ($docsQ.data?.items ?? []).slice(0, 4) as doc}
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
