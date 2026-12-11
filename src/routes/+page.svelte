<script lang="ts">
  import { goto } from "$app/navigation";
  import { authStore } from "$lib/stores/auth.svelte";
  import BrandLogo from "$lib/components/BrandLogo.svelte";
  import { ArrowRight, Wallet, TrendingUp, FileLock2, HeartPulse } from "lucide-svelte";

  $effect(() => {
    if (!authStore.isLoading && authStore.isAuthenticated) {
      goto(authStore.isAdmin ? "/admin" : "/dashboard", { replaceState: true });
    }
  });
</script>

{#if authStore.isLoading}
  <div class="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] text-sm text-[var(--text-muted)]">
    Loading Ladger...
  </div>
{:else if !authStore.isAuthenticated}
  <div class="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
    <!-- Quiet Top Navigation -->
    <header class="border-b border-[var(--border-hairline)]">
      <div class="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
        <BrandLogo />
        <div class="flex items-center gap-4">
          <a
            href="/auth/login"
            class="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            Sign in
          </a>
          <a
            href="/auth/register"
            class="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-ink)] hover:opacity-90 transition-opacity"
          >
            Get started
          </a>
        </div>
      </div>
    </header>

    <!-- Asymmetric Hero -->
    <main class="mx-auto max-w-5xl px-6 py-16 md:py-24">
      <div class="max-w-2xl">
        <h1 class="text-3xl font-semibold tracking-tight text-[var(--text-primary)] md:text-5xl md:leading-[1.12]">
          One private ledger for wealth, investments, documents, and health
        </h1>
        <p class="mt-5 text-base leading-relaxed text-[var(--text-secondary)]">
          Track monthly net worth, live stock & crypto portfolios, AES-256-GCM encrypted documents, plus BMI progress and daily habits in one calm workspace.
        </p>
        <div class="mt-8 flex flex-wrap items-center gap-4">
          <a
            href="/auth/register"
            class="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-ink)] hover:opacity-90 transition-opacity"
          >
            <span>Create account</span>
            <ArrowRight size={16} strokeWidth={1.75} />
          </a>
          <a
            href="/auth/login"
            class="rounded-lg border border-[var(--border-strong)] px-5 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] transition-colors"
          >
            I already have an account
          </a>
        </div>
      </div>

      <!-- Quiet Ledger Preview Grid -->
      <div class="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <Wallet size={18} strokeWidth={1.5} class="text-[var(--accent-text)]" />
          <h2 class="mt-4 text-sm font-medium text-[var(--text-primary)]">Net Worth</h2>
          <p class="mt-1.5 text-sm text-[var(--text-muted)]">
            Flexible asset & liability categories with monthly net worth snapshots.
          </p>
        </div>

        <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <TrendingUp size={18} strokeWidth={1.5} class="text-[var(--positive)]" />
          <h2 class="mt-4 text-sm font-medium text-[var(--text-primary)]">Investment Portfolio</h2>
          <p class="mt-1.5 text-sm text-[var(--text-muted)]">
            Log buy and sell transactions with live stock & crypto market prices.
          </p>
        </div>

        <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <FileLock2 size={18} strokeWidth={1.5} class="text-[var(--text-secondary)]" />
          <h2 class="mt-4 text-sm font-medium text-[var(--text-primary)]">Document Vault</h2>
          <p class="mt-1.5 text-sm text-[var(--text-muted)]">
            Every file is encrypted on disk before storage and decrypted only on download.
          </p>
        </div>

        <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <HeartPulse size={18} strokeWidth={1.5} class="text-[var(--warning)]" />
          <h2 class="mt-4 text-sm font-medium text-[var(--text-primary)]">Health & Habits</h2>
          <p class="mt-1.5 text-sm text-[var(--text-muted)]">
            Automatic BMI evaluation, weight progress history, and daily habit tracking.
          </p>
        </div>
      </div>
    </main>
  </div>
{:else}
  <div class="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] text-sm text-[var(--text-muted)]">
    Opening Ladger...
  </div>
{/if}
