<script lang="ts">
  import type { Snippet } from "svelte";
  import { goto } from "$app/navigation";
  import { authStore } from "$lib/stores/auth.svelte";
  import AppShell from "$lib/components/AppShell.svelte";

  interface Props {
    children: Snippet;
  }

  let { children }: Props = $props();

  $effect(() => {
    if (!authStore.isLoading && !authStore.isAuthenticated) {
      goto("/auth/login", { replaceState: true });
    }
  });
</script>

{#if authStore.isLoading}
  <div class="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] text-sm text-[var(--text-muted)]">
    Loading Ladger...
  </div>
{:else if authStore.isAuthenticated}
  <AppShell>
    {@render children()}
  </AppShell>
{:else}
  <div class="flex min-h-screen flex-col items-center justify-center gap-3 bg-[var(--bg-canvas)] px-4 text-center">
    <p class="text-sm text-[var(--text-muted)]">Redirecting to sign in...</p>
    <a
      href="/auth/login"
      class="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
    >
      Open Sign In
    </a>
  </div>
{/if}
