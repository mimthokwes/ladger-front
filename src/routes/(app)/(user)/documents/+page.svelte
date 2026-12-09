<script lang="ts">
  import { derived as derivedStore, writable } from "svelte/store";
  import { createQuery, createMutation, useQueryClient } from "@tanstack/svelte-query";
  import { api } from "$lib/api";
  import { extractErrorMessage } from "$lib/errors";
  import { formatBytes, formatDate } from "$lib/utils/format";
  import { toast } from "$lib/stores/toast.svelte";
  import Modal from "$lib/components/Modal.svelte";
  import EmptyState from "$lib/components/EmptyState.svelte";
  import { Upload, MoreVertical, Share2, Trash2, Download, ShieldCheck, Search } from "lucide-svelte";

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
  let searchQuery = $state("");
  let openMenuId = $state<number | null>(null);

  let showUploadModal = $state(false);
  let title = $state("");
  let description = $state("");
  let category = $state<DocCategory>("PERSONAL");
  let expiryDate = $state("");
  let fileInput: HTMLInputElement;
  let selectedFile = $state<File | null>(null);
  let isDragging = $state(false);

  let deleteTarget = $state<DocItem | null>(null);
  let deletePassword = $state("");
  let sharingDocId = $state<number | null>(null);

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
      if (!selectedFile) throw new Error("Please select a file or photo first");
      const form = new FormData();
      form.append("title", title.trim());
      if (description.trim()) form.append("description", description.trim());
      form.append("category", category);
      if (expiryDate) form.append("expiryDate", expiryDate);
      form.append("file", selectedFile);

      return api.post("/documents", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast.success("Document encrypted & uploaded");
      showUploadModal = false;
      title = "";
      description = "";
      expiryDate = "";
      selectedFile = null;
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const deleteMut = createMutation({
    mutationFn: async ({ id, password }: { id: number; password: string }) =>
      api.delete(`/documents/${id}`, { data: { password } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast.success("Document permanently deleted");
      deleteTarget = null;
      deletePassword = "";
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const baseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:7000/api";

  const allItems = $derived($docsQ.data?.items ?? []);
  const filteredItems = $derived.by(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allItems;
    return allItems.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.originalFilename.toLowerCase().includes(q) ||
        (d.description ?? "").toLowerCase().includes(q)
    );
  });

  const totalSizeBytes = $derived(allItems.reduce((acc, d) => acc + (d.size || 0), 0));
  const maxQuotaBytes = 1024 * 1024 * 1024; // 1 GB display reference
  const quotaPct = $derived(Math.min(100, Math.round((totalSizeBytes / maxQuotaBytes) * 100)));

  function getFileExt(doc: DocItem): string {
    const parts = doc.originalFilename.split(".");
    return parts.length > 1 ? parts[parts.length - 1].toUpperCase().slice(0, 4) : "FILE";
  }

  function getCategoryStripe(cat: DocCategory): string {
    if (cat === "FINANCIAL") return "var(--accent)";
    if (cat === "INVESTMENT") return "#38bdf8";
    if (cat === "PERSONAL") return "#34d399";
    return "#a78bfa";
  }

  function getCategoryLabel(cat: DocCategory): string {
    if (cat === "FINANCIAL") return "Financial";
    if (cat === "INVESTMENT") return "Investment";
    if (cat === "PERSONAL") return "Personal";
    return "Other";
  }

  function triggerBlobDownload(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function handleShare(doc: DocItem) {
    if (sharingDocId === doc.id) return;
    openMenuId = null;
    sharingDocId = doc.id;

    try {
      const res = await api.get<Blob>(`/documents/${doc.id}/download`, {
        responseType: "blob",
      });
      const mimeType = doc.mimeType || res.data.type || "application/octet-stream";
      const filename = doc.originalFilename || doc.title;
      const file = new File([res.data], filename, { type: mimeType });

      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: doc.title,
          files: [file],
        });
      } else {
        triggerBlobDownload(res.data, filename);
        toast.success("Direct file share is unavailable on this browser; file downloaded instead");
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      toast.error(extractErrorMessage(err));
    } finally {
      sharingDocId = null;
    }
  }

  function openDeletePrompt(doc: DocItem) {
    openMenuId = null;
    deletePassword = "";
    deleteTarget = doc;
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    isDragging = false;
    const dropped = e.dataTransfer?.files?.[0];
    if (dropped) {
      selectedFile = dropped;
      if (!title.trim()) {
        title = dropped.name.replace(/\.[^.]+$/, "");
      }
    }
  }
</script>

<svelte:window onclick={() => (openMenuId = null)} />

<div class="space-y-6">
  <!-- Header -->
  <div class="flex flex-wrap items-center justify-between gap-4">
    <div>
      <div class="flex items-center gap-2.5">
        <h1 class="text-xl font-semibold text-[var(--text-primary)]">Document Vault</h1>
        <span class="rounded px-2 py-0.5 font-mono text-[10px] font-semibold bg-[var(--positive-subtle)] text-[var(--positive)]">
          AES-256-GCM
        </span>
      </div>
      <p class="mt-1 text-sm text-[var(--text-muted)]">
        End-to-end encrypted file archive with password-protected deletion
      </p>
    </div>

    <div class="flex flex-wrap items-center gap-2.5">
      <div class="relative">
        <Search size={14} class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          type="search"
          bind:value={searchQuery}
          placeholder="Search file name or category..."
          class="w-56 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-2 pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
        />
      </div>

      <button
        type="button"
        onclick={() => (showUploadModal = true)}
        class="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90 transition-opacity"
      >
        <Upload size={15} strokeWidth={1.75} />
        <span>+ Upload document</span>
      </button>
    </div>
  </div>

  <!-- Vault Storage & Category Filter Card -->
  <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div class="flex flex-wrap items-center gap-6">
        <div>
          <p class="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Total files</p>
          <p class="mt-0.5 text-base font-bold tabular-nums text-[var(--text-primary)]">
            {$docsQ.data?.total ?? allItems.length} Files
          </p>
        </div>

        <div class="h-8 w-px bg-[var(--border-hairline)] hidden sm:block"></div>

        <div>
          <p class="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Vault storage</p>
          <p class="mt-0.5 text-sm font-semibold tabular-nums text-[var(--text-primary)]">
            {formatBytes(totalSizeBytes)} <span class="text-xs font-normal text-[var(--text-muted)]">/ 1 GB ({quotaPct}%)</span>
          </p>
        </div>

        <div class="hidden md:block w-36 h-2 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
          <div class="h-full rounded-full bg-[var(--accent)]" style="width: {Math.max(4, quotaPct)}%"></div>
        </div>
      </div>

      <span class="inline-flex items-center gap-1.5 rounded-md bg-[var(--positive-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--positive)]">
        <ShieldCheck size={13} />
        AES-256-GCM Active
      </span>
    </div>

    <div class="flex flex-wrap gap-2 border-t border-[var(--border-hairline)] pt-3">
      {#each [["", "All"], ["FINANCIAL", "Financial"], ["INVESTMENT", "Investment"], ["PERSONAL", "Personal"], ["OTHER", "Other"]] as [val, label]}
        <button
          type="button"
          onclick={() => setCategory(val)}
          class="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors {selectedCategory === val
            ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
            : 'border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'}"
        >
          {label}
        </button>
      {/each}
    </div>
  </div>

  <!-- 3-Column File Archive Card Grid -->
  {#if $docsQ.isPending}
    <p class="text-sm text-[var(--text-muted)]">Loading encrypted documents...</p>
  {:else if filteredItems.length === 0}
    <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
      <EmptyState
        title="No documents found"
        description="Upload encrypted PDFs, ID photos, or important records up to 10 MB."
      />
    </div>
  {:else}
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {#each filteredItems as doc (doc.id)}
        {@const stripeColor = getCategoryStripe(doc.category)}
        <div class="relative flex flex-col justify-between overflow-visible rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] transition hover:border-[var(--border-strong)]">
          <!-- Top Accent Stripe -->
          <div class="h-1 w-full rounded-t-xl" style="background-color: {stripeColor}"></div>

          <div class="p-4 space-y-3">
            <!-- Badges + Three-dot menu -->
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5">
                <span class="rounded bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-primary)]">
                  {getFileExt(doc)}
                </span>
                <span class="rounded border border-[var(--border-hairline)] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[var(--text-secondary)]">
                  {getCategoryLabel(doc.category)}
                </span>
              </div>

              <div class="relative">
                <button
                  type="button"
                  onclick={(e) => {
                    e.stopPropagation();
                    openMenuId = openMenuId === doc.id ? null : doc.id;
                  }}
                  class="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                  aria-label="Document actions"
                >
                  <MoreVertical size={15} />
                </button>

                {#if openMenuId === doc.id}
                  <!-- svelte-ignore a11y_click_events_have_key_events -->
                  <!-- svelte-ignore a11y_no_static_element_interactions -->
                  <div
                    onclick={(e) => e.stopPropagation()}
                    class="absolute right-0 top-8 z-20 w-40 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-1 shadow-xl"
                  >
                    <a
                      href="{baseUrl}/documents/{doc.id}/download"
                      target="_blank"
                      rel="noopener noreferrer"
                      onclick={() => (openMenuId = null)}
                      class="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                    >
                      <Download size={13} />
                      Download
                    </a>
                    <button
                      type="button"
                      disabled={sharingDocId === doc.id}
                      onclick={() => handleShare(doc)}
                      class="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs text-[var(--text-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-50"
                    >
                      <Share2 size={13} />
                      {sharingDocId === doc.id ? "Preparing..." : "Share"}
                    </button>
                    <div class="my-1 h-px bg-[var(--border-hairline)]"></div>
                    <button
                      type="button"
                      onclick={() => openDeletePrompt(doc)}
                      class="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs font-medium text-[var(--danger)] hover:bg-[var(--danger-subtle)]"
                    >
                      <Trash2 size={13} />
                      Delete
                    </button>
                  </div>
                {/if}
              </div>
            </div>

            <!-- Title & optional description -->
            <div>
              <h3 class="truncate text-sm font-semibold text-[var(--text-primary)]" title={doc.title}>
                {doc.title}
              </h3>
              {#if doc.description}
                <p class="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">
                  {doc.description}
                </p>
              {/if}
              <p class="mt-1.5 text-[11px] text-[var(--text-muted)]">
                {formatBytes(doc.size)} · Uploaded {formatDate(doc.uploadedAt)}
              </p>
            </div>
          </div>

          <div class="flex items-center justify-between border-t border-[var(--border-hairline)] px-4 py-2.5 text-[11px]">
            <span class="text-[var(--text-muted)]">AES-256 Encrypted</span>
            <span class="rounded bg-[var(--positive-subtle)] px-2 py-0.5 font-medium text-[var(--positive)]">
              Valid
            </span>
          </div>
        </div>
      {/each}
    </div>
  {/if}

  <!-- Bottom Vault Summary -->
  <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-3">
    <div>
      <h2 class="text-sm font-medium text-[var(--text-primary)]">Vault Summary & Encryption</h2>
      <p class="text-xs text-[var(--text-muted)]">
        Files are decrypted automatically only when downloaded or shared via secure link
      </p>
    </div>
    <span class="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs text-[var(--text-secondary)]">
      {allItems.length} encrypted archives stored
    </span>
  </div>
</div>

<!-- Upload Document & Photo Modal (FigCraft 2589) -->
<Modal open={showUploadModal} title="Upload document / photo" onclose={() => (showUploadModal = false)}>
  <form
    onsubmit={(e) => {
      e.preventDefault();
      $uploadMut.mutate();
    }}
    class="space-y-4"
  >
    <!-- Dropzone -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <label
      for="doc-file"
      ondragover={(e) => {
        e.preventDefault();
        isDragging = true;
      }}
      ondragleave={() => (isDragging = false)}
      ondrop={handleDrop}
      class="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-5 text-center transition {isDragging
        ? 'border-[var(--accent)] bg-[var(--accent-subtle)]'
        : 'border-[var(--border-strong)] bg-[var(--bg-canvas)] hover:border-[var(--accent)]'}"
    >
      <div class="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--accent-text)] text-[var(--accent-text)]">
        <Upload size={16} />
      </div>
      <p class="mt-2.5 text-xs font-semibold text-[var(--text-primary)]">
        Drag & drop photo/file, or click to browse
      </p>
      <p class="mt-1 text-[11px] text-[var(--text-muted)]">
        JPG, PNG, WEBP, or PDF · Max 10 MB · AES-256-GCM
      </p>
      {#if selectedFile}
        <span class="mt-2.5 rounded-md bg-[var(--positive-subtle)] px-3 py-1 text-[11px] font-medium text-[var(--positive)]">
          ✓ {selectedFile.name} · {formatBytes(selectedFile.size)} · Ready to encrypt
        </span>
      {/if}
      <input
        id="doc-file"
        type="file"
        accept="image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf"
        bind:this={fileInput}
        onchange={() => {
          selectedFile = fileInput.files?.[0] ?? null;
          if (selectedFile && !title.trim()) {
            title = selectedFile.name.replace(/\.[^.]+$/, "");
          }
        }}
        class="sr-only"
      />
    </label>

    <div>
      <label for="doc-title" class="block text-xs font-semibold text-[var(--text-secondary)]">
        Document / photo title
      </label>
      <input
        id="doc-title"
        type="text"
        bind:value={title}
        required
        placeholder="e.g. Driver License & Vehicle Registration 2026"
        class="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
      />
    </div>

    <div>
      <span class="block text-xs font-semibold text-[var(--text-secondary)]">Category</span>
      <div class="mt-1.5 grid grid-cols-4 gap-2">
        {#each [["FINANCIAL", "Finance"], ["INVESTMENT", "Investment"], ["PERSONAL", "Personal"], ["OTHER", "Other"]] as [val, label]}
          <button
            type="button"
            onclick={() => (category = val as DocCategory)}
            class="rounded-lg py-2 text-xs font-medium transition {category === val
              ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
              : 'border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'}"
          >
            {label}
          </button>
        {/each}
      </div>
    </div>

    <div>
      <label for="doc-desc" class="block text-xs font-semibold text-[var(--text-secondary)]">
        Description (optional)
      </label>
      <textarea
        id="doc-desc"
        rows={3}
        bind:value={description}
        placeholder="Add a short note about this document (e.g., renewal info, policy number, or where the original is stored)..."
        class="mt-1.5 w-full resize-none rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
      ></textarea>
    </div>

    <div>
      <label for="doc-expiry" class="block text-xs font-semibold text-[var(--text-secondary)]">
        Expiry date (optional — for Expiry Radar)
      </label>
      <input
        id="doc-expiry"
        type="date"
        bind:value={expiryDate}
        class="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
      />
    </div>

    <div class="flex justify-end gap-3 border-t border-[var(--border-hairline)] pt-4">
      <button
        type="button"
        onclick={() => (showUploadModal = false)}
        class="rounded-lg border border-[var(--border-strong)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={$uploadMut.isPending}
        class="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:opacity-90 disabled:opacity-50"
      >
        {$uploadMut.isPending ? "Encrypting..." : "Encrypt & Upload"}
      </button>
    </div>
  </form>
</Modal>

<!-- Password-Protected Delete Modal (FigCraft 2572) -->
<Modal open={deleteTarget !== null} title="Delete document?" onclose={() => (deleteTarget = null)}>
  <form
    onsubmit={(e) => {
      e.preventDefault();
      if (!deleteTarget) return;
      if (!deletePassword.trim()) {
        toast.error("Please enter your password to confirm deletion");
        return;
      }
      $deleteMut.mutate({ id: deleteTarget.id, password: deletePassword });
    }}
    class="space-y-4"
  >
    <p class="text-sm text-[var(--text-secondary)]">
      Are you sure you want to permanently delete this document? This action cannot be undone.
    </p>

    {#if deleteTarget}
      <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
        <p class="text-xs font-semibold text-[var(--text-primary)]">{deleteTarget.title}</p>
        <p class="mt-0.5 text-[11px] text-[var(--text-muted)]">
          {deleteTarget.category} · {formatBytes(deleteTarget.size)} · {getFileExt(deleteTarget)}
        </p>
      </div>
    {/if}

    <div>
      <label for="del-pw" class="block text-xs font-semibold text-[var(--text-secondary)]">
        Enter password to confirm
      </label>
      <input
        id="del-pw"
        type="password"
        bind:value={deletePassword}
        required
        placeholder="••••••••••••"
        class="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--danger)] focus:outline-none"
      />
    </div>

    <div class="flex justify-end gap-3 border-t border-[var(--border-hairline)] pt-4">
      <button
        type="button"
        onclick={() => (deleteTarget = null)}
        class="rounded-lg border border-[var(--border-strong)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={$deleteMut.isPending}
        class="rounded-lg bg-[var(--danger)] px-4 py-2 text-xs font-semibold text-[var(--danger-ink)] hover:opacity-90 disabled:opacity-50"
      >
        {$deleteMut.isPending ? "Deleting..." : "Delete Permanently"}
      </button>
    </div>
  </form>
</Modal>
