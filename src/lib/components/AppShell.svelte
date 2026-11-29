<script lang="ts">
  import type { Snippet } from "svelte";
  import { page } from "$app/state";
  import { goto } from "$app/navigation";
  import { authStore } from "$lib/stores/auth.svelte";
  import { toast } from "$lib/stores/toast.svelte";
  import BrandLogo from "$lib/components/BrandLogo.svelte";
  import {
    LayoutDashboard,
    Wallet,
    TrendingUp,
    FileLock2,
    HeartPulse,
    Settings,
    Shield,
    ShieldCheck,
    LogOut,
    Menu,
    X,
  } from "lucide-svelte";

  interface Props {
    children: Snippet;
  }

  let { children }: Props = $props();
  let mobileOpen = $state(false);

  const userNav = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/wealth", label: "Kekayaan", icon: Wallet },
    { href: "/investment", label: "Investasi", icon: TrendingUp },
    { href: "/documents", label: "Dokumen", icon: FileLock2 },
    { href: "/health", label: "Kesehatan", icon: HeartPulse },
  ];

  const adminNav = [{ href: "/admin", label: "Portal Admin", icon: Shield }];

  const navItems = $derived(authStore.isAdmin ? adminNav : userNav);

  async function handleLogout() {
    await authStore.logout();
    toast.success("Berhasil keluar");
    goto("/auth/login");
  }
</script>

<div class="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
  <!-- Desktop Slim Icon-Only Sidebar (64px wide, full height, hover tooltips) -->
  <aside class="hidden md:flex md:w-16 md:flex-col md:items-center md:border-r md:border-[var(--border-hairline)] md:bg-[var(--bg-surface)]">
    <div class="group relative flex h-16 w-full items-center justify-center border-b border-[var(--border-hairline)]">
      <div class="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)]">
        <ShieldCheck size={18} strokeWidth={1.75} class="text-[var(--accent)]" />
      </div>
      <span class="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100">
        Ladger
      </span>
    </div>

    <nav class="flex flex-1 flex-col items-center gap-1.5 py-4 w-full">
      {#each navItems as item}
        {@const active = page.url.pathname.startsWith(item.href)}
        {@const Icon = item.icon}
        <a
          href={item.href}
          aria-label={item.label}
          class="group relative flex h-10 w-10 items-center justify-center rounded-lg transition-colors {active
            ? 'bg-[var(--bg-elevated)] text-[var(--accent)] border border-[var(--border-strong)]'
            : 'text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'}"
        >
          <Icon size={18} strokeWidth={1.5} />
          <span class="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100">
            {item.label}
          </span>
        </a>
      {/each}

      <div class="mt-auto pt-4 border-t border-[var(--border-hairline)] w-full flex flex-col items-center gap-1.5">
        <a
          href="/settings"
          aria-label="Pengaturan"
          class="group relative flex h-10 w-10 items-center justify-center rounded-lg transition-colors {page.url.pathname.startsWith('/settings')
            ? 'bg-[var(--bg-elevated)] text-[var(--accent)] border border-[var(--border-strong)]'
            : 'text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'}"
        >
          <Settings size={18} strokeWidth={1.5} />
          <span class="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100">
            Pengaturan
          </span>
        </a>

        <button
          type="button"
          onclick={handleLogout}
          aria-label="Keluar"
          class="group relative flex h-10 w-10 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--danger)] transition-colors"
        >
          <LogOut size={18} strokeWidth={1.5} />
          <span class="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100">
            Keluar{authStore.user?.name ? ` (${authStore.user.name})` : ""}
          </span>
        </button>
      </div>
    </nav>
  </aside>

  <!-- Mobile Header + Content -->
  <div class="flex flex-1 flex-col min-w-0">
    <header class="flex h-16 items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 md:hidden">
      <BrandLogo />
      <button
        type="button"
        onclick={() => (mobileOpen = !mobileOpen)}
        class="rounded-md p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
        aria-label="Toggle menu"
      >
        {#if mobileOpen}
          <X size={18} strokeWidth={1.5} />
        {:else}
          <Menu size={18} strokeWidth={1.5} />
        {/if}
      </button>
    </header>

    {#if mobileOpen}
      <div class="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-3 space-y-1 md:hidden">
        {#each navItems as item}
          {@const active = page.url.pathname.startsWith(item.href)}
          {@const Icon = item.icon}
          <a
            href={item.href}
            onclick={() => (mobileOpen = false)}
            class="flex h-9 items-center gap-2.5 rounded-lg px-3 text-sm {active
              ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
              : 'text-[var(--text-secondary)]'}"
          >
            <Icon size={16} strokeWidth={1.5} />
            <span>{item.label}</span>
          </a>
        {/each}
        <a
          href="/settings"
          onclick={() => (mobileOpen = false)}
          class="flex h-9 items-center gap-2.5 rounded-lg px-3 text-sm text-[var(--text-secondary)]"
        >
          <Settings size={16} strokeWidth={1.5} />
          <span>Pengaturan</span>
        </a>
        <button
          type="button"
          onclick={handleLogout}
          class="flex h-9 w-full items-center gap-2.5 rounded-lg px-3 text-sm text-[var(--danger)]"
        >
          <LogOut size={16} strokeWidth={1.5} />
          <span>Keluar</span>
        </button>
      </div>
    {/if}

    <main class="flex-1 px-4 py-6 md:px-8 md:py-8">
      <div class="mx-auto max-w-6xl">
        {@render children()}
      </div>
    </main>
  </div>
</div>
