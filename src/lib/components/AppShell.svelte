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
  } from "lucide-svelte";

  interface Props {
    children: Snippet;
  }

  let { children }: Props = $props();

  const userNav = [
    { href: "/dashboard", label: "Home", icon: LayoutDashboard },
    { href: "/wealth", label: "Wealth", icon: Wallet },
    { href: "/investment", label: "Investment", icon: TrendingUp },
    { href: "/documents", label: "Documents", icon: FileLock2 },
    { href: "/health", label: "Health", icon: HeartPulse },
  ];

  const adminNav = [{ href: "/admin", label: "Admin Portal", icon: Shield }];

  const navItems = $derived(authStore.isAdmin ? adminNav : userNav);
  const activeIndex = $derived(
    Math.max(
      0,
      navItems.findIndex((item) => page.url.pathname.startsWith(item.href))
    )
  );
  const hasActiveNav = $derived(
    navItems.some((item) => page.url.pathname.startsWith(item.href))
  );

  async function handleLogout() {
    await authStore.logout();
    toast.success("Logged out");
    goto("/auth/login");
  }
</script>

<div class="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
  <!-- Desktop Slim Icon-Only Sidebar (64px wide, full height, hover tooltips) -->
  <aside class="hidden md:sticky md:top-0 md:flex md:h-screen md:w-16 md:shrink-0 md:flex-col md:items-center md:border-r md:border-[var(--border-hairline)] md:bg-[var(--bg-surface)]">
    <div class="group relative flex h-16 w-full items-center justify-center border-b border-[var(--border-hairline)]">
      <div class="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)]">
        <ShieldCheck size={18} strokeWidth={1.75} class="text-[var(--accent-text)]" />
      </div>
      <span class="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100">
        Ladger
      </span>
    </div>

    <nav class="flex flex-1 flex-col items-center gap-2 py-4 w-full">
      {#each navItems as item}
        {@const active = page.url.pathname.startsWith(item.href)}
        {@const Icon = item.icon}
        <a
          href={item.href}
          aria-label={item.label}
          class="group relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors {active
            ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
            : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'}"
        >
          <Icon size={17} strokeWidth={1.75} />
          <span class="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100">
            {item.label}
          </span>
        </a>
      {/each}

      <div class="mt-auto pt-4 border-t border-[var(--border-hairline)] w-full flex flex-col items-center gap-2">
        <a
          href="/settings"
          aria-label="Settings"
          class="group relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors {page.url.pathname.startsWith('/settings')
            ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
            : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'}"
        >
          <Settings size={17} strokeWidth={1.75} />
          <span class="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100">
            Settings
          </span>
        </a>

        <button
          type="button"
          onclick={handleLogout}
          aria-label="Logout"
          class="group relative flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--danger)] transition-colors"
        >
          <LogOut size={17} strokeWidth={1.75} />
          <span class="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100">
            Logout{authStore.user?.name ? ` (${authStore.user.name})` : ""}
          </span>
        </button>
      </div>
    </nav>
  </aside>

  <!-- Mobile Header + Content + Floating Curved Bottom Navbar -->
  <div class="flex flex-1 flex-col min-w-0">
    <header class="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 px-3.5 backdrop-blur md:hidden">
      <BrandLogo />
      <div class="flex items-center gap-1.5">
        <a
          href="/settings"
          aria-label="Settings"
          class="flex h-9 w-9 items-center justify-center rounded-lg transition-colors {page.url.pathname.startsWith('/settings')
            ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
            : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'}"
        >
          <Settings size={17} strokeWidth={1.75} />
        </a>
        <button
          type="button"
          onclick={handleLogout}
          aria-label="Logout"
          class="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--danger)] transition-colors"
        >
          <LogOut size={17} strokeWidth={1.75} />
        </button>
      </div>
    </header>

    <main class="flex-1 overflow-x-hidden px-3.5 pt-4 pb-28 sm:px-5 sm:pt-5 md:px-7 md:py-6">
      <div class="mx-auto max-w-[1400px]">
        {@render children()}
      </div>
    </main>

    <!-- Mobile Floating Curved-Notch Bottom Navigation Bar -->
    <nav
      aria-label="Mobile Navigation"
      class="fixed inset-x-3 bottom-3 z-40 h-16 md:hidden"
    >
      <!-- Deep Semicircular Notch Background Layer -->
      {#if hasActiveNav}
        <div
          class="pointer-events-none absolute inset-0 flex"
          style="filter: drop-shadow(var(--shadow-nav));"
        >
          <div
            class="h-full rounded-l-2xl border-y border-l border-[var(--border-hairline)] bg-[var(--bg-surface)] transition-[width] duration-300 ease-out"
            style="width: max(0px, calc({((activeIndex + 0.5) / navItems.length) * 100}% - 34px));"
          ></div>
          <svg
            width="68"
            height="64"
            viewBox="0 0 68 64"
            fill="none"
            class="h-16 w-[68px] shrink-0"
            aria-hidden="true"
          >
            <path
              d="M 0 0 C 3 0, 5 0.5, 6 2 A 28 28 0 0 0 62 2 C 63 0.5, 65 0, 68 0 L 68 64 L 0 64 Z"
              fill="var(--bg-surface)"
            />
            <path
              d="M 0 0.5 C 3 0.5, 5 0.8, 6 2 A 28 28 0 0 0 62 2 C 63 0.8, 65 0.5, 68 0.5"
              stroke="var(--border-hairline)"
              stroke-width="1"
            />
            <line
              x1="0"
              y1="63.5"
              x2="68"
              y2="63.5"
              stroke="var(--border-hairline)"
              stroke-width="1"
            />
          </svg>
          <div class="h-full flex-1 rounded-r-2xl border-y border-r border-[var(--border-hairline)] bg-[var(--bg-surface)]"></div>
        </div>

        <!-- Sliding Floating Active Ball -->
        {@const ActiveIcon = navItems[activeIndex]?.icon}
        <div
          aria-hidden="true"
          class="pointer-events-none absolute -top-[21px] z-20 flex h-11 w-11 items-center justify-center rounded-full border-[2.5px] border-[var(--accent-text)] bg-[var(--bg-elevated)] text-[var(--accent-text)] transition-[left] duration-300 ease-out"
          style="left: calc({((activeIndex + 0.5) / navItems.length) * 100}% - 22px); box-shadow: var(--shadow-floating);"
        >
          {#if ActiveIcon}
            <ActiveIcon size={20} strokeWidth={2} />
          {/if}
        </div>
      {:else}
        <div
          class="pointer-events-none absolute inset-0 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
          style="filter: drop-shadow(var(--shadow-nav));"
        ></div>
      {/if}

      <!-- Interactive Tabs -->
      <div
        class="relative z-10 grid h-full"
        style="grid-template-columns: repeat({navItems.length}, minmax(0, 1fr));"
      >
        {#each navItems as item}
          {@const active = page.url.pathname.startsWith(item.href)}
          {@const Icon = item.icon}
          <a
            href={item.href}
            data-sveltekit-preload-data="tap"
            aria-label={item.label}
            aria-current={active ? "page" : undefined}
            class="relative flex h-full flex-col items-center justify-center text-center select-none"
          >
            {#if !active}
              <span class="flex h-8 w-8 items-center justify-center text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
                <Icon size={19} strokeWidth={1.75} />
              </span>
            {:else}
              <span class="mt-7 text-[10px] font-semibold leading-none text-[var(--text-primary)]">
                {item.label}
              </span>
            {/if}
          </a>
        {/each}
      </div>
    </nav>
  </div>
</div>
