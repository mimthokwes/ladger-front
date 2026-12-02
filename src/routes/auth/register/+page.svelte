<script lang="ts">
  import { goto } from "$app/navigation";
  import { api } from "$lib/api";
  import { extractErrorMessage } from "$lib/errors";
  import { authStore, type AuthUser } from "$lib/stores/auth.svelte";
  import { toast } from "$lib/stores/toast.svelte";
  import BrandLogo from "$lib/components/BrandLogo.svelte";

  let name = $state("");
  let email = $state("");
  let password = $state("");
  let submitting = $state(false);
  let errorMsg = $state<string | null>(null);

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    errorMsg = null;
    submitting = true;
    try {
      const { data } = await api.post<{ user: AuthUser }>("/auth/register", {
        name,
        email,
        password,
      });
      authStore.setUser(data.user);
      toast.success("Account created successfully");
      goto("/dashboard");
    } catch (err) {
      errorMsg = extractErrorMessage(err, "Registration failed");
    } finally {
      submitting = false;
    }
  }
</script>

<div class="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] px-4">
  <div class="w-full max-w-sm rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
    <div class="mb-6">
      <BrandLogo />
    </div>

    <h1 class="text-xl font-semibold text-[var(--text-primary)]">Create new account</h1>
    <p class="mt-1 text-sm text-[var(--text-muted)]">Start tracking your wealth, investments, and health.</p>

    {#if errorMsg}
      <div class="mt-4 rounded-lg border border-[var(--danger)]/30 bg-[var(--danger-subtle)] px-3 py-2.5 text-sm text-[var(--danger)]">
        {errorMsg}
      </div>
    {/if}

    <form onsubmit={handleSubmit} class="mt-5 space-y-4">
      <div>
        <label for="name" class="block text-sm text-[var(--text-secondary)]">Name</label>
        <input
          id="name"
          type="text"
          bind:value={name}
          required
          minlength={2}
          placeholder="Full name"
          class="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
        />
      </div>

      <div>
        <label for="email" class="block text-sm text-[var(--text-secondary)]">Email</label>
        <input
          id="email"
          type="email"
          bind:value={email}
          required
          placeholder="name@domain.com"
          class="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
        />
      </div>

      <div>
        <label for="password" class="block text-sm text-[var(--text-secondary)]">Password</label>
        <input
          id="password"
          type="password"
          bind:value={password}
          required
          minlength={8}
          maxlength={72}
          placeholder="Minimum 8 characters"
          class="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        class="w-full rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-ink)] hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {submitting ? "Creating account..." : "Create account"}
      </button>
    </form>

    <p class="mt-5 text-center text-sm text-[var(--text-muted)]">
      Already have an account?
      <a href="/auth/login" class="text-[var(--text-primary)] underline underline-offset-4">Sign in</a>
    </p>
  </div>
</div>
