<script lang="ts">
  import { createQuery, createMutation, useQueryClient } from "@tanstack/svelte-query";
  import { api } from "$lib/api";
  import { extractErrorMessage } from "$lib/errors";
  import { formatDate } from "$lib/utils/format";
  import { toast } from "$lib/stores/toast.svelte";
  import LineChart from "$lib/components/LineChart.svelte";
  import EmptyState from "$lib/components/EmptyState.svelte";
  import KpiGroup from "$lib/components/KpiGroup.svelte";
  import { Plus, Trash2, CheckCircle2, Circle } from "lucide-svelte";

  interface HealthProfile {
    heightCm: number;
    weightKg: number;
    targetWeightKg: number | null;
    bmiEvaluation: {
      bmi: number;
      label: string;
      isWarning: boolean;
      warningMessage: string;
    };
  }

  interface HealthLog {
    id: number;
    loggedAt: string;
    weightKg: number;
    heightCm: number;
    bmi: number;
    notes: string | null;
  }

  interface HealthObligation {
    id: number;
    title: string;
    category: string;
    frequency: string;
    isCompleted: boolean;
  }

  const queryClient = useQueryClient();

  const profileQ = createQuery({
    queryKey: ["health", "profile"],
    queryFn: async () => (await api.get<{ profile: HealthProfile }>("/health/profile")).data.profile,
  });

  const logsQ = createQuery({
    queryKey: ["health", "logs"],
    queryFn: async () => (await api.get<{ logs: HealthLog[] }>("/health/logs")).data.logs,
  });

  const obligationsQ = createQuery({
    queryKey: ["health", "obligations"],
    queryFn: async () =>
      (await api.get<{ obligations: HealthObligation[] }>("/health/obligations")).data.obligations,
  });

  let logWeight = $state<number>(65);
  let logNotes = $state("");
  let newObligationTitle = $state("");

  const createLogMut = createMutation({
    mutationFn: async () =>
      api.post("/health/logs", {
        weightKg: Number(logWeight),
        notes: logNotes || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health"] });
      toast.success("Berat badan dicatat");
      logNotes = "";
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const deleteLogMut = createMutation({
    mutationFn: async (id: number) => api.delete(`/health/logs/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health", "logs"] });
      toast.success("Log dihapus");
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const createObligMut = createMutation({
    mutationFn: async () => api.post("/health/obligations", { title: newObligationTitle }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health", "obligations"] });
      newObligationTitle = "";
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const toggleObligMut = createMutation({
    mutationFn: async (id: number) => api.patch(`/health/obligations/${id}/toggle`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["health", "obligations"] }),
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const deleteObligMut = createMutation({
    mutationFn: async (id: number) => api.delete(`/health/obligations/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["health", "obligations"] }),
    onError: (err) => toast.error(extractErrorMessage(err)),
  });
  const doneHabits = $derived(($obligationsQ.data ?? []).filter((o) => o.isCompleted).length);
  const totalHabits = $derived(($obligationsQ.data ?? []).length);
</script>

<div class="space-y-6">
  <div class="flex flex-wrap items-center justify-between gap-4">
    <div>
      <h1 class="text-xl font-semibold text-[var(--text-primary)]">Kesehatan & Vitals</h1>
      <p class="mt-1 text-sm text-[var(--text-muted)]">Pemantauan berat badan, evaluasi BMI, dan checklist kebiasaan rutin.</p>
    </div>

    {#if $profileQ.data}
      <div class="flex items-center gap-2 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-medium text-[var(--accent-ink)]">
        <span class="rounded bg-[var(--accent-ink)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent)]">Insight</span>
        <span>{$profileQ.data.bmiEvaluation.warningMessage || `BMI ${$profileQ.data.bmiEvaluation.bmi} — ${$profileQ.data.bmiEvaluation.label}`}</span>
      </div>
    {/if}
  </div>

  <!-- 4 KPI Cards matching Figma -->
  <KpiGroup
    mobileVariant="switcher"
    items={[
      {
        label: "Berat saat ini",
        shortLabel: "Berat",
        value: $profileQ.data ? `${$profileQ.data.weightKg} kg` : "-",
        badge: $profileQ.data ? `${$profileQ.data.heightCm} cm` : "Belum diatur",
        tone: "gain",
      },
      {
        label: "Skor BMI",
        shortLabel: "BMI",
        value: $profileQ.data ? String($profileQ.data.bmiEvaluation.bmi) : "-",
        badge: $profileQ.data ? $profileQ.data.bmiEvaluation.label : "-",
        tone: $profileQ.data?.bmiEvaluation.isWarning ? "warn" : "gain",
      },
      {
        label: "Target berat",
        shortLabel: "Target",
        value: $profileQ.data?.targetWeightKg ? `${$profileQ.data.targetWeightKg} kg` : "Belum diatur",
        badge: "Target",
        tone: "gain",
      },
      {
        label: "Kebiasaan rutin",
        shortLabel: "Habit",
        value: `${doneHabits}/${totalHabits}`,
        badge: totalHabits > 0 ? `${Math.round((doneHabits / totalHabits) * 100)}%` : "0%",
        tone: "lime",
      },
    ]}
  />

  <div class="grid gap-6 lg:grid-cols-3">
    <div class="lg:col-span-2 space-y-6">
      <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <h2 class="mb-4 text-sm font-medium text-[var(--text-primary)]">Grafik berat badan</h2>
        {#if ($logsQ.data ?? []).length > 0}
          <LineChart
            labels={($logsQ.data ?? []).map((l) => l.loggedAt.slice(0, 10))}
            values={($logsQ.data ?? []).map((l) => l.weightKg)}
            label="Berat (kg)"
            accentColor="#34d399"
            heightClass="h-52 sm:h-64"
          />
        {:else}
          <EmptyState title="Belum ada riwayat timbangan" description="Catat berat badan pertamamu di bawah." />
        {/if}
      </div>

      <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <h2 class="mb-3 text-sm font-medium text-[var(--text-primary)]">Catat timbangan</h2>
        <form
          onsubmit={(e) => {
            e.preventDefault();
            $createLogMut.mutate();
          }}
          class="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end"
        >
          <div class="w-full sm:w-28">
            <label for="w-kg" class="block text-xs text-[var(--text-secondary)]">Berat (kg)</label>
            <input id="w-kg" type="number" step="0.1" bind:value={logWeight} required class="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm tabular-nums text-[var(--text-primary)]" />
          </div>
          <div class="min-w-0 flex-1">
            <label for="w-note" class="block text-xs text-[var(--text-secondary)]">Catatan</label>
            <input id="w-note" type="text" bind:value={logNotes} placeholder="Opsional" class="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]" />
          </div>
          <button type="submit" disabled={$createLogMut.isPending} class="min-h-[40px] w-full sm:w-auto rounded-lg bg-[var(--text-primary)] px-4 py-2 text-sm font-medium text-[#0d0e11]">
            Simpan
          </button>
        </form>

        {#if ($logsQ.data ?? []).length > 0}
          <div class="mt-4 divide-y divide-[var(--border-hairline)]">
            {#each [...($logsQ.data ?? [])].reverse().slice(0, 6) as log (log.id)}
              <div class="flex items-center justify-between py-2.5 text-sm">
                <div>
                  <span class="font-medium tabular-nums text-[var(--text-primary)]">{log.weightKg} kg</span>
                  <span class="ml-2 text-xs text-[var(--text-muted)]">BMI {log.bmi} · {formatDate(log.loggedAt)}</span>
                </div>
                <button
                  type="button"
                  onclick={() => $deleteLogMut.mutate(log.id)}
                  class="rounded p-1 text-[var(--text-muted)] hover:text-[var(--danger)]"
                  aria-label="Hapus log"
                >
                  <Trash2 size={14} strokeWidth={1.5} />
                </button>
              </div>
            {/each}
          </div>
        {/if}
      </div>
    </div>

    <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
      <h2 class="mb-3 text-sm font-medium text-[var(--text-primary)]">Kebiasaan & checklist</h2>

      <form
        onsubmit={(e) => {
          e.preventDefault();
          if (newObligationTitle.trim()) $createObligMut.mutate();
        }}
        class="mb-4 flex gap-2"
      >
        <input
          type="text"
          bind:value={newObligationTitle}
          placeholder="Tambah target..."
          class="flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 text-sm text-[var(--text-primary)]"
        />
        <button
          type="submit"
          class="rounded-lg bg-[var(--text-primary)] px-3 py-1.5 text-sm font-medium text-[#0d0e11]"
          aria-label="Tambah"
        >
          <Plus size={16} strokeWidth={1.5} />
        </button>
      </form>

      {#if ($obligationsQ.data ?? []).length === 0}
        <p class="text-sm text-[var(--text-muted)]">Belum ada checklist.</p>
      {:else}
        <div class="divide-y divide-[var(--border-hairline)]">
          {#each $obligationsQ.data ?? [] as item (item.id)}
            <div class="flex items-center justify-between gap-2 py-2.5">
              <button
                type="button"
                onclick={() => $toggleObligMut.mutate(item.id)}
                class="flex flex-1 items-center gap-2.5 text-left text-sm"
              >
                {#if item.isCompleted}
                  <CheckCircle2 size={16} strokeWidth={1.5} class="shrink-0 text-[var(--positive)]" />
                  <span class="line-through text-[var(--text-muted)]">{item.title}</span>
                {:else}
                  <Circle size={16} strokeWidth={1.5} class="shrink-0 text-[var(--text-muted)]" />
                  <span class="text-[var(--text-primary)]">{item.title}</span>
                {/if}
              </button>
              <button
                type="button"
                onclick={() => $deleteObligMut.mutate(item.id)}
                class="rounded p-1 text-[var(--text-muted)] hover:text-[var(--danger)]"
                aria-label="Hapus checklist"
              >
                <Trash2 size={14} strokeWidth={1.5} />
              </button>
            </div>
          {/each}
        </div>
      {/if}
    </div>
  </div>
</div>
