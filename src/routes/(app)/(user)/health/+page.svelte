<script lang="ts">
  import { createQuery, createMutation, useQueryClient } from "@tanstack/svelte-query";
  import { api } from "$lib/api";
  import { extractErrorMessage } from "$lib/errors";
  import { formatDate } from "$lib/utils/format";
  import { toast } from "$lib/stores/toast.svelte";
  import LineChart from "$lib/components/LineChart.svelte";
  import EmptyState from "$lib/components/EmptyState.svelte";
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

  let logWeight = $state<number>(68);
  let logNotes = $state("");
  let newObligationTitle = $state("");
  let weightInputEl: HTMLInputElement;

  const createLogMut = createMutation({
    mutationFn: async () =>
      api.post("/health/logs", {
        weightKg: Number(logWeight),
        notes: logNotes.trim() || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health"] });
      toast.success("Weight entry recorded");
      logNotes = "";
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const deleteLogMut = createMutation({
    mutationFn: async (id: number) => api.delete(`/health/logs/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health", "logs"] });
      toast.success("Log deleted");
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const createObligMut = createMutation({
    mutationFn: async () => api.post("/health/obligations", { title: newObligationTitle.trim() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health", "obligations"] });
      newObligationTitle = "";
      toast.success("Habit added");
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
  const habitRate = $derived(totalHabits > 0 ? Math.round((doneHabits / totalHabits) * 100) : 0);

  const sortedLogs = $derived(
    [...($logsQ.data ?? [])].sort((a, b) => a.loggedAt.localeCompare(b.loggedAt))
  );
  const latestLogs = $derived([...sortedLogs].reverse());

  const startWeight = $derived(sortedLogs[0]?.weightKg ?? $profileQ.data?.weightKg ?? 0);
  const currentWeight = $derived($profileQ.data?.weightKg ?? latestLogs[0]?.weightKg ?? 0);
  const targetWeight = $derived($profileQ.data?.targetWeightKg ?? null);

  const weightDeltaTotal = $derived(
    sortedLogs.length >= 2 ? Number((currentWeight - startWeight).toFixed(1)) : 0
  );

  const weightProgressPct = $derived.by(() => {
    if (!targetWeight || startWeight === targetWeight) return 100;
    const totalNeeded = Math.abs(startWeight - targetWeight);
    const covered = Math.abs(startWeight - currentWeight);
    return Math.min(100, Math.max(0, Math.round((covered / totalNeeded) * 100)));
  });

  const bmiZoneIndex = $derived.by(() => {
    const bmi = $profileQ.data?.bmiEvaluation.bmi ?? 0;
    if (bmi <= 0) return -1;
    if (bmi < 18.5) return 0;
    if (bmi < 25) return 1;
    if (bmi < 30) return 2;
    return 3;
  });

  const notesLogs = $derived(latestLogs.filter((l) => l.notes && l.notes.trim().length > 0));
</script>

<div class="space-y-6">
  <!-- Header -->
  <div class="flex flex-wrap items-center justify-between gap-4">
    <div>
      <h1 class="text-xl font-semibold text-[var(--text-primary)]">Health</h1>
      <p class="mt-1 text-sm text-[var(--text-muted)]">
        Weight progress, BMI evaluation, daily habits & medical health notes
      </p>
    </div>

    <div class="flex flex-wrap items-center gap-2.5">
      {#if $profileQ.data}
        <div class="flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
          <span class="h-2 w-2 rounded-full bg-[var(--positive)]"></span>
          <span>Status: <strong class="text-[var(--text-primary)]">{$profileQ.data.bmiEvaluation.label}</strong></span>
          <span class="text-[var(--text-muted)]">•</span>
          <span>{doneHabits}/{totalHabits} habits</span>
        </div>
      {/if}

      <button
        type="button"
        onclick={() => weightInputEl?.focus()}
        class="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-ink)] transition hover:opacity-90"
      >
        <Plus size={14} strokeWidth={2.2} />
        Log weight
      </button>
    </div>
  </div>

  <!-- Row 1: 4 Progress & Evaluation Cards -->
  <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
    <!-- Weight Progress Card (Wide) -->
    <div class="lg:col-span-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-3">
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-medium text-[var(--text-secondary)]">Weight progress</span>
        {#if weightDeltaTotal !== 0}
          <span class="rounded px-2 py-0.5 text-[11px] font-medium bg-[var(--positive-subtle)] text-[var(--positive)]">
            {weightDeltaTotal > 0 ? `+${weightDeltaTotal}` : weightDeltaTotal} kg logged
          </span>
        {/if}
      </div>

      <div class="flex items-baseline gap-2.5">
        <span class="text-2xl font-bold tabular-nums text-[var(--text-primary)]">
          {currentWeight ? `${currentWeight} kg` : "-"}
        </span>
        {#if targetWeight}
          <span class="text-xs text-[var(--text-muted)]">
            → {targetWeight} kg ({Math.abs(Number((currentWeight - targetWeight).toFixed(1)))} kg to go)
          </span>
        {/if}
      </div>

      <div>
        <div class="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
          <div class="h-full rounded-full bg-[var(--accent)] transition-all" style="width: {weightProgressPct}%"></div>
        </div>
        <div class="mt-1.5 flex items-center justify-between text-[11px]">
          <span class="text-[var(--text-muted)]">Start: {startWeight ? `${startWeight} kg` : "-"}</span>
          <span class="font-semibold text-[var(--accent-text)]">{weightProgressPct}% achieved</span>
          <span class="text-[var(--text-muted)]">Goal: {targetWeight ? `${targetWeight} kg` : "Unset"}</span>
        </div>
      </div>

      {#if $profileQ.data}
        <p class="text-[11px] text-[var(--text-muted)]">
          Height: {$profileQ.data.heightCm} cm · {sortedLogs.length} recorded entries
        </p>
      {/if}
    </div>

    <!-- BMI Score & 4-Zone Bar -->
    <div class="lg:col-span-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-3">
      <span class="text-xs font-medium text-[var(--text-secondary)]">BMI Score & Zone</span>

      <div class="flex items-center gap-2.5">
        <span class="text-2xl font-bold tabular-nums text-[var(--text-primary)]">
          {$profileQ.data ? $profileQ.data.bmiEvaluation.bmi : "-"}
        </span>
        {#if $profileQ.data}
          <span class="rounded px-2 py-0.5 text-[11px] font-medium {$profileQ.data.bmiEvaluation.isWarning
            ? 'bg-[var(--warning-subtle)] text-[var(--warning)]'
            : 'bg-[var(--positive-subtle)] text-[var(--positive)]'}">
            {$profileQ.data.bmiEvaluation.label}
          </span>
        {/if}
      </div>

      <div class="grid grid-cols-4 gap-1.5">
        <div class="h-1.5 rounded-full {bmiZoneIndex === 0 ? 'bg-[#38bdf8]' : 'bg-[#38bdf8]/25'}"></div>
        <div class="h-1.5 rounded-full {bmiZoneIndex === 1 ? 'bg-[var(--positive)]' : 'bg-[var(--positive)]/25'}"></div>
        <div class="h-1.5 rounded-full {bmiZoneIndex === 2 ? 'bg-[var(--warning)]' : 'bg-[var(--warning)]/25'}"></div>
        <div class="h-1.5 rounded-full {bmiZoneIndex === 3 ? 'bg-[var(--danger)]' : 'bg-[var(--danger)]/25'}"></div>
      </div>

      <p class="text-[11px] text-[var(--text-muted)]">
        {$profileQ.data?.bmiEvaluation.warningMessage || "Healthy reference range: 18.5 – 24.9"}
      </p>
    </div>

    <!-- Habit Consistency -->
    <div class="lg:col-span-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-2">
      <span class="text-xs font-medium text-[var(--text-secondary)]">Habit consistency</span>
      <p class="text-2xl font-bold tabular-nums text-[var(--text-primary)]">{habitRate}%</p>
      <span class="inline-block w-fit rounded px-2 py-0.5 text-[11px] font-medium bg-[var(--positive-subtle)] text-[var(--positive)]">
        {doneHabits}/{totalHabits} done today
      </span>
    </div>

    <!-- Total Logs -->
    <div class="lg:col-span-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-2">
      <span class="text-xs font-medium text-[var(--text-secondary)]">Recorded logs</span>
      <p class="text-2xl font-bold tabular-nums text-[var(--text-primary)]">{sortedLogs.length}</p>
      <span class="text-[11px] text-[var(--text-muted)]">
        {latestLogs[0] ? `Latest: ${formatDate(latestLogs[0].loggedAt)}` : "No entries yet"}
      </span>
    </div>
  </div>

  <!-- Row 2: Weight Trend Chart + Quick Log & History -->
  <div class="grid gap-6 lg:grid-cols-3">
    <div class="lg:col-span-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
      <div class="mb-4 flex items-center justify-between">
        <div>
          <h2 class="text-sm font-medium text-[var(--text-primary)]">Weight trend & target line</h2>
          <p class="text-xs text-[var(--text-muted)]">Historical weight progression across logged entries</p>
        </div>
        {#if targetWeight}
          <span class="rounded px-2.5 py-1 text-xs font-semibold bg-[var(--accent-subtle)] text-[var(--accent-text)]">
            Target: {targetWeight} kg
          </span>
        {/if}
      </div>

      {#if sortedLogs.length > 0}
        <LineChart
          labels={sortedLogs.map((l) => formatDate(l.loggedAt))}
          values={sortedLogs.map((l) => l.weightKg)}
          label="Weight (kg)"
          heightClass="h-60"
        />
      {:else}
        <EmptyState
          title="No weight logs yet"
          description="Record your first weight entry on the right to see your progress chart."
        />
      {/if}
    </div>

    <!-- Log Weight & History -->
    <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
      <h2 class="text-sm font-medium text-[var(--text-primary)]">Log weight & history</h2>

      <form
        onsubmit={(e) => {
          e.preventDefault();
          $createLogMut.mutate();
        }}
        class="space-y-2.5"
      >
        <div class="flex gap-2">
          <input
            bind:this={weightInputEl}
            type="number"
            step="0.1"
            min="20"
            max="300"
            bind:value={logWeight}
            required
            placeholder="kg"
            class="w-24 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm tabular-nums text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
          />
          <input
            type="text"
            bind:value={logNotes}
            placeholder="Health note (optional)..."
            class="min-w-0 flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={$createLogMut.isPending}
            class="rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90 disabled:opacity-50"
          >
            Save
          </button>
        </div>
      </form>

      <div class="space-y-2">
        {#each latestLogs.slice(0, 4) as log, idx}
          {@const prev = latestLogs[idx + 1]}
          {@const diff = prev ? Number((log.weightKg - prev.weightKg).toFixed(1)) : 0}
          <div class="flex items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2.5">
            <div>
              <p class="text-xs font-semibold tabular-nums text-[var(--text-primary)]">{log.weightKg} kg</p>
              <p class="text-[11px] text-[var(--text-muted)]">BMI {log.bmi} · {formatDate(log.loggedAt)}</p>
            </div>
            <div class="flex items-center gap-2">
              {#if diff !== 0}
                <span class="rounded px-2 py-0.5 text-[10px] font-medium tabular-nums {diff < 0
                  ? 'bg-[var(--positive-subtle)] text-[var(--positive)]'
                  : 'bg-[var(--warning-subtle)] text-[var(--warning)]'}">
                  {diff > 0 ? `+${diff}` : diff} kg
                </span>
              {/if}
              <button
                type="button"
                onclick={() => $deleteLogMut.mutate(log.id)}
                class="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--danger)]"
                aria-label="Delete weight log"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        {/each}
      </div>
    </div>
  </div>

  <!-- Row 3: Habits & Daily Progress + Health Notes -->
  <div class="grid gap-6 lg:grid-cols-2">
    <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-medium text-[var(--text-primary)]">Habits & daily progress</h2>
        <span class="rounded px-2 py-0.5 text-[11px] font-medium bg-[var(--positive-subtle)] text-[var(--positive)]">
          {doneHabits}/{totalHabits} done today
        </span>
      </div>

      <form
        onsubmit={(e) => {
          e.preventDefault();
          if (newObligationTitle.trim()) $createObligMut.mutate();
        }}
        class="flex gap-2"
      >
        <input
          type="text"
          bind:value={newObligationTitle}
          placeholder="Add new habit target..."
          class="flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
        />
        <button
          type="submit"
          disabled={$createObligMut.isPending}
          class="rounded-lg bg-[var(--accent)] px-3 py-2 text-[var(--accent-ink)] hover:opacity-90 disabled:opacity-50"
          aria-label="Add habit"
        >
          <Plus size={15} strokeWidth={2.2} />
        </button>
      </form>

      {#if ($obligationsQ.data ?? []).length === 0}
        <p class="text-xs text-[var(--text-muted)]">No habits added yet. Add a daily target above.</p>
      {:else}
        <div class="space-y-2.5">
          {#each $obligationsQ.data ?? [] as ob (ob.id)}
            <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3 space-y-2">
              <div class="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onclick={() => $toggleObligMut.mutate(ob.id)}
                  class="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                >
                  {#if ob.isCompleted}
                    <CheckCircle2 size={16} class="shrink-0 text-[var(--positive)]" />
                  {:else}
                    <Circle size={16} class="shrink-0 text-[var(--text-muted)]" />
                  {/if}
                  <span class="truncate text-xs font-medium {ob.isCompleted ? 'text-[var(--text-secondary)] line-through' : 'text-[var(--text-primary)]'}">
                    {ob.title}
                  </span>
                </button>

                <div class="flex items-center gap-2">
                  <span class="rounded px-2 py-0.5 text-[10px] font-medium {ob.isCompleted
                    ? 'bg-[var(--positive-subtle)] text-[var(--positive)]'
                    : 'bg-[var(--warning-subtle)] text-[var(--warning)]'}">
                    {ob.isCompleted ? "Done" : ob.frequency || "Daily"}
                  </span>
                  <button
                    type="button"
                    onclick={() => $deleteObligMut.mutate(ob.id)}
                    class="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--danger)]"
                    aria-label="Delete habit"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <div class="h-1 w-full overflow-hidden rounded-full bg-[var(--bg-canvas)]">
                <div
                  class="h-full rounded-full transition-all {ob.isCompleted ? 'bg-[var(--accent)]' : 'bg-[var(--warning)]'}"
                  style="width: {ob.isCompleted ? 100 : 35}%"
                ></div>
              </div>
            </div>
          {/each}
        </div>
      {/if}
    </div>

    <!-- Health Notes & Medical Condition -->
    <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-medium text-[var(--text-primary)]">Health notes & medical condition</h2>
        <button
          type="button"
          onclick={() => weightInputEl?.focus()}
          class="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--accent-ink)] hover:opacity-90"
        >
          <Plus size={12} strokeWidth={2.2} />
          Add note
        </button>
      </div>

      {#if notesLogs.length === 0}
        <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 text-xs text-[var(--text-muted)]">
          No medical or health notes recorded yet. Add a note when logging your weight above to track checkups, lab results, or recovery observations.
        </div>
      {:else}
        <div class="space-y-2.5">
          {#each notesLogs.slice(0, 5) as note (note.id)}
            <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3.5 space-y-1.5">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-semibold text-[var(--text-primary)]">
                  Health Checkup · {note.weightKg} kg
                </span>
                <div class="flex items-center gap-2">
                  <span class="rounded bg-[var(--positive-subtle)] px-2 py-0.5 text-[10px] font-medium text-[var(--positive)]">
                    Note
                  </span>
                  <span class="text-[11px] text-[var(--text-muted)]">{formatDate(note.loggedAt)}</span>
                </div>
              </div>
              <p class="text-xs leading-relaxed text-[var(--text-secondary)]">{note.notes}</p>
            </div>
          {/each}
        </div>
      {/if}
    </div>
  </div>
</div>
