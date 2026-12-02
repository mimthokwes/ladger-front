<script lang="ts">
  import { onMount } from "svelte";
  import { api } from "$lib/api";
  import { extractErrorMessage } from "$lib/errors";
  import { authStore } from "$lib/stores/auth.svelte";
  import {
    ACCENT_THEMES,
    settingsStore,
    type AccentTheme,
    type PrimaryCurrency,
  } from "$lib/stores/settings.svelte";
  import { toast } from "$lib/stores/toast.svelte";
  import { Check, RefreshCw } from "lucide-svelte";

  let name = $state(authStore.user?.name ?? "");
  let password = $state("");
  let saving = $state(false);

  const accentOptions = Object.values(ACCENT_THEMES);

  onMount(() => {
    settingsStore.fetchLiveRate(false);
  });

  async function handleSaveProfile(e: SubmitEvent) {
    e.preventDefault();
    saving = true;
    try {
      const payload: { name?: string; password?: string } = {};
      if (name.trim()) payload.name = name.trim();
      if (password.trim()) payload.password = password.trim();

      await api.patch("/auth/profile", payload);
      await authStore.fetchMe();
      password = "";
      toast.success("Profile updated");
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      saving = false;
    }
  }

  function handleCurrencyChange(val: PrimaryCurrency) {
    settingsStore.setCurrency(val);
    toast.success(`Primary currency changed to ${val}`);
  }

  function handleAccentChange(theme: AccentTheme) {
    settingsStore.setAccentTheme(theme);
    toast.success(`Theme accent changed to ${ACCENT_THEMES[theme].name}`);
  }

  function handlePrivacyToggle() {
    settingsStore.toggleHideNominal();
  }
</script>

<div class="space-y-6">
  <div class="flex flex-wrap items-center justify-between gap-4">
    <div>
      <h1 class="text-xl font-semibold text-[var(--text-primary)]">Settings</h1>
      <p class="mt-1 text-sm text-[var(--text-muted)]">
        Account profile, display preferences, theme accent, security & bank integrations.
      </p>
    </div>
  </div>

  <div class="grid gap-6 lg:grid-cols-2">
    <div class="space-y-6">
      <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <h2 class="text-sm font-medium text-[var(--text-primary)]">Account profile</h2>
        <form onsubmit={handleSaveProfile} class="mt-4 space-y-4">
          <div>
            <label for="s-name" class="block text-sm text-[var(--text-secondary)]">Name</label>
            <input
              id="s-name"
              type="text"
              bind:value={name}
              required
              class="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <div>
            <label for="s-pw" class="block text-sm text-[var(--text-secondary)]">New password (optional)</label>
            <input
              id="s-pw"
              type="password"
              bind:value={password}
              minlength={8}
              placeholder="Leave blank to keep current password"
              class="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            class="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-ink)] transition hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </form>
      </div>

      <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
        <h2 class="text-sm font-medium text-[var(--text-primary)]">Display preferences</h2>

        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-[var(--text-primary)]">Primary currency</p>
            <p class="text-xs text-[var(--text-muted)]">Convert wealth & portfolio summary display</p>
          </div>
          <div class="flex gap-2">
            {#each ["IDR", "USD"] as cur}
              <button
                type="button"
                onclick={() => handleCurrencyChange(cur as PrimaryCurrency)}
                class="rounded-md px-3 py-1.5 text-xs font-medium transition {settingsStore.currency === cur
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'border border-[var(--border-strong)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'}"
              >
                {cur}
              </button>
            {/each}
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
          <div>
            <p class="text-sm text-[var(--text-primary)]">Conversion rate (1 USD)</p>
            <p class="text-xs text-[var(--text-muted)]">Fetched automatically from market (Yahoo Finance)</p>
          </div>
          <div class="flex items-center gap-2">
            <span class="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium tabular-nums text-[var(--text-primary)]">
              Rp {settingsStore.usdRate.toLocaleString("en-US")}
            </span>
            <button
              type="button"
              onclick={() => settingsStore.fetchLiveRate(true)}
              disabled={settingsStore.loadingRate}
              class="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] disabled:opacity-50"
              aria-label="Refresh exchange rate"
            >
              <RefreshCw size={13} strokeWidth={1.5} class={settingsStore.loadingRate ? "animate-spin" : ""} />
              <span>{settingsStore.loadingRate ? "Loading..." : "Refresh"}</span>
            </button>
          </div>
        </div>

        <div class="flex items-center justify-between border-t border-[var(--border-hairline)] pt-4">
          <div>
            <p class="text-sm text-[var(--text-primary)]">Hide amounts</p>
            <p class="text-xs text-[var(--text-muted)]">Privacy mode when opening the app in public places</p>
          </div>
          <button
            type="button"
            onclick={handlePrivacyToggle}
            class="rounded-md border border-[var(--border-strong)] px-3 py-1.5 text-xs font-medium transition {settingsStore.hideNominal
              ? 'bg-[var(--accent-subtle)] text-[var(--accent)] border-[var(--accent)]'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'}"
          >
            {settingsStore.hideNominal ? "Active" : "Off"}
          </button>
        </div>
      </div>
    </div>

    <div class="space-y-6">
      <!-- Theme Accent Color Picker (FigCraft 2430) -->
      <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
        <div>
          <h2 class="text-sm font-medium text-[var(--text-primary)]">Theme accent color</h2>
          <p class="mt-0.5 text-xs text-[var(--text-muted)]">Choose the primary highlight color</p>
        </div>

        <div class="space-y-2 pt-1">
          {#each accentOptions as option}
            {@const isActive = settingsStore.accentTheme === option.id}
            <button
              type="button"
              onclick={() => handleAccentChange(option.id)}
              class="flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left transition {isActive
                ? 'bg-[var(--bg-elevated)] border-[var(--accent)]'
                : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] hover:bg-[var(--bg-hover)]'}"
            >
              <div class="flex items-center gap-3">
                <span
                  class="h-4 w-4 rounded-full shrink-0"
                  style="background-color: {option.hex}"
                ></span>
                <div>
                  <p class="text-xs font-semibold text-[var(--text-primary)]">{option.name}</p>
                  <p class="text-[11px] font-mono text-[var(--text-muted)]">{option.hex}</p>
                </div>
              </div>

              {#if isActive}
                <span class="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold bg-[var(--accent-subtle)] text-[var(--accent)]">
                  <Check size={12} strokeWidth={2.2} />
                  Active
                </span>
              {/if}
            </button>
          {/each}
        </div>
      </div>

      <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
        <h2 class="text-sm font-medium text-[var(--text-primary)]">Security & authentication</h2>
        <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3.5 flex items-center justify-between gap-3">
          <div>
            <p class="text-xs font-medium text-[var(--text-primary)]">Email & Password Login</p>
            <p class="mt-0.5 text-[11px] text-[var(--text-muted)]">Standard authentication with encrypted HTTP-only session</p>
          </div>
          <span class="rounded px-2 py-0.5 text-[11px] font-medium bg-[var(--positive-subtle)] text-[var(--positive)]">Active</span>
        </div>
        <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3.5 flex items-center justify-between gap-3">
          <div>
            <p class="text-xs font-medium text-[var(--text-primary)]">Google Account</p>
            <p class="mt-0.5 text-[11px] text-[var(--text-muted)]">{authStore.user?.email ?? "Connected via OAuth"}</p>
          </div>
          <span class="rounded px-2 py-0.5 text-[11px] font-medium bg-[var(--positive-subtle)] text-[var(--positive)]">Ready</span>
        </div>
      </div>

      <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div>
            <h2 class="text-sm font-medium text-[var(--text-primary)]">Cashless Integration (BRImo & SeaBank)</h2>
            <p class="mt-0.5 text-xs text-[var(--text-muted)]">Planned automatic sync via incoming transaction email notifications</p>
          </div>
          <span class="rounded px-2 py-0.5 text-[11px] font-medium bg-[var(--accent-subtle)] text-[var(--accent)]">
            Planned
          </span>
        </div>
        <div class="grid gap-2.5 sm:grid-cols-2">
          <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3">
            <p class="text-xs font-medium text-[var(--text-primary)]">BRI Mobile (BRImo)</p>
            <p class="mt-0.5 text-[11px] text-[var(--text-muted)]">Email mutation auto-parser</p>
          </div>
          <div class="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3">
            <p class="text-xs font-medium text-[var(--text-primary)]">SeaBank Indonesia</p>
            <p class="mt-0.5 text-[11px] text-[var(--text-muted)]">Email mutation auto-parser</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
