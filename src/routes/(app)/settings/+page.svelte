<script lang="ts">
  import { onMount } from "svelte";
  import { api } from "$lib/api";
  import { extractErrorMessage } from "$lib/errors";
  import { authStore } from "$lib/stores/auth.svelte";
  import { settingsStore, type PrimaryCurrency } from "$lib/stores/settings.svelte";
  import { toast } from "$lib/stores/toast.svelte";
  import { RefreshCw } from "lucide-svelte";

  let name = $state(authStore.user?.name ?? "");
  let password = $state("");
  let saving = $state(false);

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
      toast.success("Profil diperbarui");
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      saving = false;
    }
  }

  function handleCurrencyChange(val: PrimaryCurrency) {
    settingsStore.setCurrency(val);
    toast.success(`Mata uang utama diubah ke ${val}`);
  }

  function handlePrivacyToggle() {
    settingsStore.toggleHideNominal();
  }
</script>

<div class="max-w-2xl space-y-6">
  <div>
    <h1 class="text-xl font-semibold text-[var(--text-primary)]">Pengaturan</h1>
    <p class="mt-1 text-sm text-[var(--text-muted)]">Kelola akun dan preferensi tampilan nominal.</p>
  </div>

  <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
    <h2 class="text-sm font-medium text-[var(--text-primary)]">Profil akun</h2>
    <form onsubmit={handleSaveProfile} class="mt-4 space-y-4">
      <div>
        <label for="s-name" class="block text-sm text-[var(--text-secondary)]">Nama</label>
        <input id="s-name" type="text" bind:value={name} required class="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]" />
      </div>
      <div>
        <label for="s-pw" class="block text-sm text-[var(--text-secondary)]">Kata sandi baru (opsional)</label>
        <input id="s-pw" type="password" bind:value={password} minlength={8} placeholder="Kosongkan jika tidak ingin mengubah" class="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]" />
      </div>
      <button type="submit" disabled={saving} class="rounded-lg bg-[var(--text-primary)] px-4 py-2 text-sm font-medium text-[#0d0e11]">
        {saving ? "Menyimpan..." : "Simpan perubahan"}
      </button>
    </form>
  </div>

  <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
    <h2 class="text-sm font-medium text-[var(--text-primary)]">Preferensi tampilan</h2>

    <div class="flex items-center justify-between">
      <div>
        <p class="text-sm text-[var(--text-primary)]">Mata uang utama</p>
        <p class="text-xs text-[var(--text-muted)]">Konversi tampilan ringkasan kekayaan</p>
      </div>
      <div class="flex gap-2">
        {#each ["IDR", "USD"] as cur}
          <button
            type="button"
            onclick={() => handleCurrencyChange(cur as PrimaryCurrency)}
            class="rounded-md px-3 py-1.5 text-xs font-medium {settingsStore.currency === cur
              ? 'bg-[var(--text-primary)] text-[#0d0e11]'
              : 'border border-[var(--border-strong)] text-[var(--text-secondary)]'}"
          >
            {cur}
          </button>
        {/each}
      </div>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
      <div>
        <p class="text-sm text-[var(--text-primary)]">Kurs konversi (1 USD)</p>
        <p class="text-xs text-[var(--text-muted)]">Diambil otomatis dari pasar (Yahoo Finance)</p>
      </div>
      <div class="flex items-center gap-2">
        <span class="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium tabular-nums text-[var(--text-primary)]">
          Rp {settingsStore.usdRate.toLocaleString("id-ID")}
        </span>
        <button
          type="button"
          onclick={() => settingsStore.fetchLiveRate(true)}
          disabled={settingsStore.loadingRate}
          class="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] disabled:opacity-50"
          aria-label="Refresh kurs"
        >
          <RefreshCw size={13} strokeWidth={1.5} class={settingsStore.loadingRate ? "animate-spin" : ""} />
          <span>{settingsStore.loadingRate ? "Memuat..." : "Perbarui"}</span>
        </button>
      </div>
    </div>

    <div class="flex items-center justify-between border-t border-[var(--border-hairline)] pt-4">
      <div>
        <p class="text-sm text-[var(--text-primary)]">Sembunyikan nominal</p>
        <p class="text-xs text-[var(--text-muted)]">Mode privasi saat membuka aplikasi di tempat umum</p>
      </div>
      <button
        type="button"
        onclick={handlePrivacyToggle}
        class="rounded-md border border-[var(--border-strong)] px-3 py-1.5 text-xs font-medium {settingsStore.hideNominal
          ? 'bg-[var(--accent-subtle)] text-[var(--accent)]'
          : 'text-[var(--text-secondary)]'}"
      >
        {settingsStore.hideNominal ? "Aktif" : "Nonaktif"}
      </button>
    </div>
  </div>
</div>
