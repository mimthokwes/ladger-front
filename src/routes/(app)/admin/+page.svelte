<script lang="ts">
  import { createQuery, createMutation, useQueryClient } from "@tanstack/svelte-query";
  import { api } from "$lib/api";
  import { extractErrorMessage } from "$lib/errors";
  import { formatBytes, formatDate } from "$lib/utils/format";
  import { toast } from "$lib/stores/toast.svelte";
  import ConfirmDeleteModal from "$lib/components/ConfirmDeleteModal.svelte";
  import { Download, Trash2 } from "lucide-svelte";

  interface AdminStats {
    users: { total: number; admins: number; standard: number };
    platform: {
      wealthCategories: number;
      instruments: number;
      transactions: number;
      documents: number;
      totalStorageBytes: number;
    };
    system: { uptimeSeconds: number; memoryUsageMB: number; totalMemoryMB: number };
  }

  interface AdminUserRow {
    id: number;
    name: string;
    email: string;
    role: "user" | "admin";
    createdAt: string;
  }

  const queryClient = useQueryClient();

  const statsQ = createQuery({
    queryKey: ["admin", "stats"],
    queryFn: async () => (await api.get<{ stats: AdminStats }>("/admin/stats")).data.stats,
  });

  const usersQ = createQuery({
    queryKey: ["admin", "users"],
    queryFn: async () => (await api.get<{ users: AdminUserRow[] }>("/admin/users")).data.users,
  });

  let deleteTarget = $state<AdminUserRow | null>(null);

  const deleteUserMut = createMutation({
    mutationFn: async (id: number) => api.delete(`/admin/users/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      toast.success("Pengguna dihapus");
      deleteTarget = null;
    },
    onError: (err) => toast.error(extractErrorMessage(err)),
  });

  const baseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:7000/api";
</script>

<div class="space-y-6">
  <div class="flex flex-wrap items-center justify-between gap-4">
    <div>
      <h1 class="text-xl font-semibold text-[var(--text-primary)]">Portal Admin</h1>
      <p class="mt-1 text-sm text-[var(--text-muted)]">Statistik sistem, manajemen pengguna, dan ekspor backup database.</p>
    </div>

    <a
      href="{baseUrl}/admin/backup"
      target="_blank"
      rel="noopener noreferrer"
      class="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
    >
      <Download size={16} strokeWidth={1.5} />
      <span>Unduh backup JSON</span>
    </a>
  </div>

  {#if $statsQ.data}
    <div class="grid gap-4 sm:grid-cols-3">
      <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <p class="text-sm text-[var(--text-secondary)]">Total pengguna</p>
        <p class="mt-2 text-2xl font-semibold tabular-nums text-[var(--text-primary)]">{$statsQ.data.users.total}</p>
        <p class="mt-1 text-xs text-[var(--text-muted)]">{$statsQ.data.users.admins} admin · {$statsQ.data.users.standard} user</p>
      </div>
      <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <p class="text-sm text-[var(--text-secondary)]">Dokumen tersimpan</p>
        <p class="mt-2 text-2xl font-semibold tabular-nums text-[var(--text-primary)]">{$statsQ.data.platform.documents}</p>
        <p class="mt-1 text-xs text-[var(--text-muted)]">{formatBytes($statsQ.data.platform.totalStorageBytes)}</p>
      </div>
      <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <p class="text-sm text-[var(--text-secondary)]">Memori server</p>
        <p class="mt-2 text-2xl font-semibold tabular-nums text-[var(--text-primary)]">{$statsQ.data.system.memoryUsageMB} MB</p>
        <p class="mt-1 text-xs text-[var(--text-muted)]">Uptime {$statsQ.data.system.uptimeSeconds} dtk</p>
      </div>
    </div>
  {/if}

  <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
    <div class="border-b border-[var(--border-hairline)] px-5 py-3.5">
      <h2 class="text-sm font-medium text-[var(--text-primary)]">Daftar pengguna</h2>
    </div>

    {#if $usersQ.isPending}
      <p class="p-5 text-sm text-[var(--text-muted)]">Memuat...</p>
    {:else}
      <div class="divide-y divide-[var(--border-hairline)]">
        {#each $usersQ.data ?? [] as u (u.id)}
          <div class="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium text-[var(--text-primary)]">
                {u.name}
                <span class="ml-2 rounded border border-[var(--border-hairline)] px-1.5 py-0.5 text-xs font-normal text-[var(--text-muted)]">
                  {u.role}
                </span>
              </p>
              <p class="truncate text-xs text-[var(--text-muted)]">{u.email} · {formatDate(u.createdAt)}</p>
            </div>
            <button
              type="button"
              onclick={() => (deleteTarget = u)}
              class="shrink-0 rounded p-2 text-[var(--text-muted)] hover:text-[var(--danger)]"
              aria-label="Hapus pengguna"
            >
              <Trash2 size={15} strokeWidth={1.5} />
            </button>
          </div>
        {/each}
      </div>
    {/if}
  </div>
</div>

<ConfirmDeleteModal
  open={deleteTarget !== null}
  message={`Yakin ingin menghapus pengguna "${deleteTarget?.email ?? ""}"?`}
  isLoading={$deleteUserMut.isPending}
  oncancel={() => (deleteTarget = null)}
  onconfirm={() => deleteTarget && $deleteUserMut.mutate(deleteTarget.id)}
/>
