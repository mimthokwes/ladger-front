<script lang="ts">
  import Modal from "./Modal.svelte";

  interface Props {
    open: boolean;
    title?: string;
    message: string;
    isLoading?: boolean;
    onconfirm: () => void;
    oncancel: () => void;
  }

  let {
    open,
    title = "Confirm deletion",
    message,
    isLoading = false,
    onconfirm,
    oncancel,
  }: Props = $props();
</script>

<Modal {open} {title} onclose={oncancel} maxWidth="max-w-md">
  <p class="text-sm text-[var(--text-secondary)] leading-relaxed">{message}</p>

  <div class="mt-6 flex items-center justify-end gap-3">
    <button
      type="button"
      onclick={oncancel}
      disabled={isLoading}
      class="rounded-lg border border-[var(--border-strong)] bg-transparent px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors disabled:opacity-50"
    >
      Cancel
    </button>
    <button
      type="button"
      onclick={onconfirm}
      disabled={isLoading}
      class="rounded-lg bg-[var(--danger)] px-4 py-2 text-sm font-medium text-[var(--danger-ink)] hover:opacity-90 transition-opacity disabled:opacity-50"
    >
      {isLoading ? "Deleting..." : "Delete"}
    </button>
  </div>
</Modal>
