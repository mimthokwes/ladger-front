<script lang="ts">
  import { derived as derivedStore, writable } from "svelte/store";
  import { createQuery, createMutation, useQueryClient } from "@tanstack/svelte-query";
  import { api } from "$lib/api";
  import { extractErrorMessage } from "$lib/errors";
  import { formatBytes, formatDate } from "$lib/utils/format";
  import { toast } from "$lib/stores/toast.svelte";
  import Modal from "$lib/components/Modal.svelte";
  import ConfirmDeleteModal from "$lib/components/ConfirmDeleteModal.svelte";
  import EmptyState from "$lib/components/EmptyState.svelte";
  import DonutChart, { type DonutSlice } from "$lib/components/DonutChart.svelte";
  import KpiGroup from "$lib/components/KpiGroup.svelte";
  import { Upload, Download, Trash2 } from "lucide-svelte";

  type DocCategory = "FINANCIAL" | "PERSONAL" | "INVESTMENT" | "OTHER";

  interface DocItem {
    id: number;
    title: string;
    description: string | null;
    category: DocCategory;
    originalFilename: string;
    mimeType: string;
    size: number;
    uploadedAt: string;
  }

  const queryClient = useQueryClient();

  const categoryFilter = writable<string>("");
  let selectedCategory = $state<string>("");
  let showUploadModal = $state(false);
  let title = $state("");
  let description = $state("");
  let category = $state<DocCategory>("PERSONAL");
  let fileInput: HTMLInputElement;
  let selectedFile = $state<File | null>(null);
  let deleteTarget = $state<DocItem | null>(null);

  const docsQ = createQuery(
    derivedStore(categoryFilter, ($cat) => ({
      queryKey: ["documents", $cat],
      queryFn: async () => {
        const params = $cat ? { category: $cat } : {};
        return (await api.get<{ items: DocItem[]; total: number }>("/documents", { params })).data;
      },
    }))
  );

  function setCategory(val: string) {
    selectedCategory = val;
    categoryFilter.set(val);
  }

  const uploadMut = createMutation({
    mutationFn: async () => {
      if (!selectedFile) throw new Error("Pilih file terlebih dahulu");
      const form = new FormData();
      form.append("title", title);
      if (description) form.append("description", description);
      form.append("category", category);
      form.append("file", selectedFile);

      return api.post("/documents", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast.success("Dokumen diunggah & dienkripsi");
      showUploadModal = false;
      title = "";
      description = "";
      selectedFile = null;
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const deleteMut = createMutation({
    mutationFn: async (id: number) => api.delete(`/documents/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast.success("Dokumen dihapus");
      deleteTarget = null;
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const baseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:7000/api";

  const totalSizeBytes = $derived(
    ($docsQ.data?.items ?? []).reduce((acc, d) => acc + (d.size || 0), 0)
  );

  const categorySlices = $derived.by((): DonutSlice[] => {
    const map = new Map<string, number>();
    const labels: Record<string, string> = {
      FINANCIAL: "Keuangan",
      INVESTMENT: "Investasi",
      PERSONAL: "Pribadi",
      OTHER: "Others",
    };
    for (const d of $docsQ.data?.items ?? []) {
      const k = labels[d.category] ?? "Others";
      map.set(k, (map.get(k) ?? 0) + Math.max(1, d.size || 1));
    }
    return [...map.entries()].map(([label, value]) => ({ label, value }));
  });
</script>

<div class="space-y-6">
  <div class="flex flex-wrap items-center justify-between gap-4">
    <div>
      <h1 class="text-xl font-semibold text-[var(--text-primary)]">Brankas Dokumen</h1>
      <p class="mt-1 text-sm text-[var(--text-muted)]">File dienkripsi AES-256-GCM saat disimpan dan didekripsi saat diunduh.</p>
    </div>

    <button
      type="button"
      onclick={() => (showUploadModal = true)}
      class="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-sm font-semibold text-[var(--accent-ink)] hover:opacity-90 transition-opacity"
    >
      <Upload size={16} strokeWidth={1.5} />
      <span>Unggah dokumen</span>
    </button>
  </div>

  <!-- 4 KPI Cards matching Figma -->
  <KpiGroup
    mobileVariant="switcher"
    items={[
      {
        label: "Total file terenkripsi",
        shortLabel: "Total",
        value: `${$docsQ.data?.total ?? ($docsQ.data?.items ?? []).length} files`,
        badge: "AES-256",
        tone: "gain",
      },
      {
        label: "Kapasitas terpakai",
        shortLabel: "Ukuran",
        value: formatBytes(totalSizeBytes),
        badge: "Vault",
        tone: "gain",
      },
      {
        label: "Filter aktif",
        shortLabel: "Filter",
        value: selectedCategory || "Semua",
        badge: `${categorySlices.length} kategori`,
        tone: "lime",
      },
      {
        label: "Status enkripsi",
        shortLabel: "Enkripsi",
        value: "GCM-256",
        badge: "Aktif",
        tone: "gain",
      },
    ]}
  />

  <div class="flex flex-wrap gap-2">
    {#each [["", "Semua"], ["FINANCIAL", "Keuangan"], ["PERSONAL", "Pribadi"], ["INVESTMENT", "Investasi"], ["OTHER", "Lainnya"]] as [val, label]}
      <button
        type="button"
        onclick={() => setCategory(val)}
        class="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors {selectedCategory === val
          ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
          : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'}"
      >
        {label}
      </button>
    {/each}
  </div>

  <div class="grid gap-6 lg:grid-cols-3">
    <div class="lg:col-span-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
    {#if $docsQ.isPending}
      <p class="p-5 text-sm text-[var(--text-muted)]">Memuat dokumen...</p>
    {:else if ($docsQ.data?.items ?? []).length === 0}
      <div class="p-5">
        <EmptyState title="Belum ada dokumen" description="Unggah berkas PDF, gambar, atau dokumen penting hingga 10 MB." />
      </div>
    {:else}
      <div class="divide-y divide-[var(--border-hairline)]">
        {#each $docsQ.data?.items ?? [] as doc (doc.id)}
          <div class="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5">
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium text-[var(--text-primary)]">{doc.title}</p>
              <p class="mt-0.5 text-xs text-[var(--text-muted)]">
                {doc.originalFilename} · {formatBytes(doc.size)} · {formatDate(doc.uploadedAt)}
              </p>
            </div>

            <div class="flex items-center gap-2">
              <span class="rounded border border-[var(--border-hairline)] px-2 py-0.5 text-xs text-[var(--text-secondary)]">
                {doc.category}
              </span>
              <a
                href="{baseUrl}/documents/{doc.id}/download"
                target="_blank"
                rel="noopener noreferrer"
                class="rounded-md p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                aria-label="Unduh dokumen"
              >
                <Download size={15} strokeWidth={1.5} />
              </a>
              <button
                type="button"
                onclick={() => (deleteTarget = doc)}
                class="rounded-md p-2 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--danger)]"
                aria-label="Hapus dokumen"
              >
                <Trash2 size={15} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        {/each}
      </div>
    {/if}
    </div>

    <div class="space-y-4">
      <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <h2 class="mb-4 text-sm font-medium text-[var(--text-primary)]">Kapasitas per kategori</h2>
        {#if categorySlices.length > 0}
          <DonutChart
            slices={categorySlices}
            centerLabel="Vault"
            centerValue={formatBytes(totalSizeBytes)}
          />
        {:else}
          <p class="text-xs text-[var(--text-muted)]">Belum ada dokumen terunggah.</p>
        {/if}
      </div>

      <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2">
        <div class="rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-medium text-[var(--accent-ink)]">
          Enkripsi AES-256-GCM aktif untuk semua file
        </div>
        <p class="text-xs text-[var(--text-muted)]">
          File didekripsi otomatis saat Anda menekan tombol unduh.
        </p>
      </div>
    </div>
  </div>
</div>

<Modal open={showUploadModal} title="Unggah dokumen baru" onclose={() => (showUploadModal = false)}>
  <form
    onsubmit={(e) => {
      e.preventDefault();
      $uploadMut.mutate();
    }}
    class="space-y-4"
  >
    <div>
      <label for="doc-title" class="block text-sm text-[var(--text-secondary)]">Judul</label>
      <input id="doc-title" type="text" bind:value={title} required class="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]" />
    </div>
    <div>
      <label for="doc-cat" class="block text-sm text-[var(--text-secondary)]">Kategori</label>
      <select id="doc-cat" bind:value={category} class="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]">
        <option value="PERSONAL">Pribadi</option>
        <option value="FINANCIAL">Keuangan</option>
        <option value="INVESTMENT">Investasi</option>
        <option value="OTHER">Lainnya</option>
      </select>
    </div>
    <div>
      <label for="doc-desc" class="block text-sm text-[var(--text-secondary)]">Deskripsi (opsional)</label>
      <input id="doc-desc" type="text" bind:value={description} class="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]" />
    </div>
    <div>
      <label for="doc-file" class="block text-sm text-[var(--text-secondary)]">Pilih berkas (maks 10 MB)</label>
      <input
        id="doc-file"
        type="file"
        bind:this={fileInput}
        onchange={() => (selectedFile = fileInput.files?.[0] ?? null)}
        required
        class="mt-1.5 block w-full text-sm text-[var(--text-secondary)] file:mr-3 file:rounded-md file:border file:border-[var(--border-strong)] file:bg-[var(--bg-elevated)] file:px-3 file:py-1.5 file:text-xs file:text-[var(--text-primary)]"
      />
    </div>
    <div class="flex justify-end gap-3 pt-2">
      <button type="button" onclick={() => (showUploadModal = false)} class="rounded-lg border border-[var(--border-strong)] px-4 py-2 text-sm text-[var(--text-secondary)]">Batal</button>
      <button type="submit" disabled={$uploadMut.isPending} class="rounded-lg bg-[var(--text-primary)] px-4 py-2 text-sm font-medium text-[#0d0e11]">
        {$uploadMut.isPending ? "Mengunggah..." : "Unggah"}
      </button>
    </div>
  </form>
</Modal>

<ConfirmDeleteModal
  open={deleteTarget !== null}
  message={`Yakin ingin menghapus dokumen "${deleteTarget?.title ?? ""}"?`}
  isLoading={$deleteMut.isPending}
  oncancel={() => (deleteTarget = null)}
  onconfirm={() => deleteTarget && $deleteMut.mutate(deleteTarget.id)}
/>
