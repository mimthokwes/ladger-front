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
  import KpiCard from "$lib/components/KpiCard.svelte";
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

  let salaryInput = $state<number>(15000000);
  const splitNeeds = $derived(Math.round((Number(salaryInput) || 0) * 0.5));
  const splitWants = $derived(Math.round((Number(salaryInput) || 0) * 0.3));
  const splitSave = $derived(Math.round((Number(salaryInput) || 0) * 0.2));
</script>

<div class="space-y-6">
  <div class="flex flex-wrap items-center justify-between gap-4">
    <div>
      <h1 class="text-xl font-semibold text-[var(--text-primary)]">Kekayaan</h1>
      <p class="mt-1 text-sm text-[var(--text-muted)]">
        Total saat ini: <span class="font-medium tabular-nums text-[var(--text-primary)]">{formatCurrency(totalWealth)}</span>
      </p>
    </div>

    <div class="flex items-center gap-3">
      <button
        type="button"
        onclick={() => $createSnapshotMut.mutate()}
        disabled={$createSnapshotMut.isPending || ($categoriesQ.data?.length ?? 0) === 0}
        class="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] px-3.5 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] transition-colors disabled:opacity-50"
      >
        <Camera size={16} strokeWidth={1.5} />
        <span>Simpan snapshot</span>
      </button>
      <button
        type="button"
        onclick={() => (showCreateModal = true)}
        class="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-sm font-semibold text-[var(--accent-ink)] hover:opacity-90 transition-opacity"
      >
        <Plus size={16} strokeWidth={1.5} />
        <span>Tambah kategori</span>
      </button>
    </div>
  </div>

  <!-- Top KPI Row matching Figma -->
  <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    <KpiCard
      label="Total net worth"
      value={$categoriesQ.isPending ? "..." : formatCurrency(totalWealth)}
      badge="{($categoriesQ.data ?? []).length} pos"
      tone="gain"
    />
    <KpiCard
      label="Snapshot tercatat"
      value={String(sortedSnapshots.length)}
      badge="Bulanan"
      tone="gain"
    />
    <KpiCard
      label="Alokasi tabungan (20%)"
      value={formatCurrency(splitSave)}
      badge="Payday split"
      tone="lime"
    />
    <KpiCard
      label="Kebutuhan pokok (50%)"
      value={formatCurrency(splitNeeds)}
      badge="Estimasi"
      tone="warn"
    />
  </div>

  <!-- Visual Bento: Trend Chart + 5-Color Allocation Donut + Compact Lime Insight + Payday Split -->
  <div class="grid gap-6 lg:grid-cols-3">
    <div class="lg:col-span-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-sm font-medium text-[var(--text-primary)]">Riwayat total kekayaan</h2>
        {#if sortedSnapshots.length > 0}
          <span class="rounded-md bg-[var(--accent)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-ink)]">
            {sortedSnapshots.length} snapshot tercatat
          </span>
        {/if}
      </div>
      {#if sortedSnapshots.length > 0}
        <BarChart
          labels={sortedSnapshots.map((s) => s.period.slice(0, 10))}
          series={[
            {
              label: "Total Kekayaan",
              values: sortedSnapshots.map((s) => s.items.reduce((acc, it) => acc + parseFloat(it.amount || "0"), 0)),
              color: "#9cf82e",
            },
          ]}
          heightClass="h-64"
        />
      {:else}
        <EmptyState
          title="Belum ada snapshot"
          description="Klik Simpan snapshot untuk mulai melacak pertumbuhan kekayaan."
        />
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

      <!-- Payday 50/30/20 Calculator + Compact Lime Strip -->
      <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3">
        <div class="rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-medium text-[var(--accent-ink)]">
          Payday split 50 / 30 / 20 — hitung cepat alokasi pemasukan
        </div>
        <input
          type="number"
          bind:value={salaryInput}
          min={0}
          placeholder="Nominal pemasukan (Rp)"
          class="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs tabular-nums text-[var(--text-primary)]"
        />
        <div class="grid grid-cols-3 gap-2 text-center text-[11px]">
          <div class="rounded-md bg-[var(--bg-elevated)] p-2">
            <p class="text-[var(--text-muted)]">50% Needs</p>
            <p class="mt-0.5 font-medium tabular-nums text-[var(--text-primary)]">{formatCurrency(splitNeeds)}</p>
          </div>
          <div class="rounded-md bg-[var(--bg-elevated)] p-2">
            <p class="text-[var(--text-muted)]">30% Wants</p>
            <p class="mt-0.5 font-medium tabular-nums text-[var(--text-primary)]">{formatCurrency(splitWants)}</p>
          </div>
          <div class="rounded-md bg-[var(--bg-elevated)] p-2">
            <p class="text-[var(--text-muted)]">20% Save</p>
            <p class="mt-0.5 font-medium tabular-nums text-[var(--positive)]">{formatCurrency(splitSave)}</p>
          </div>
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
                  class="flex items-center gap-2"
                >
                  <input
                    type="number"
                    step="any"
                    bind:value={editingAmountValue}
                    class="w-36 rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 py-1 text-right text-sm tabular-nums text-[var(--text-primary)]"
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
