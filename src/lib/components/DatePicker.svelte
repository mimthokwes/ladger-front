<script lang="ts">
  import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from "lucide-svelte";

  interface Props {
    value: string; // YYYY-MM-DD
    id?: string;
    placeholder?: string;
  }

  let { value = $bindable(""), id, placeholder = "Pilih tanggal" }: Props = $props();

  let open = $state(false);
  let containerEl: HTMLDivElement | undefined = $state();

  const MONTHS_ID = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  const MONTHS_SHORT = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  function parseYmd(ymd: string): Date {
    const [y, m, d] = ymd.split("-").map(Number);
    if (y && m && d) return new Date(y, m - 1, d);
    return new Date();
  }

  function toYmd(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  const initialDate = parseYmd(value);
  let viewYear = $state(initialDate.getFullYear());
  let viewMonth = $state(initialDate.getMonth());

  $effect(() => {
    if (value) {
      const parsed = parseYmd(value);
      viewYear = parsed.getFullYear();
      viewMonth = parsed.getMonth();
    }
  });

  const formattedDisplay = $derived.by(() => {
    if (!value) return placeholder;
    const [y, m, d] = value.split("-").map(Number);
    if (!y || !m || !d) return value;
    return `${String(d).padStart(2, "0")} ${MONTHS_SHORT[m - 1]} ${y}`;
  });

  const calendarDays = $derived.by(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells: Array<{ day: number; ymd: string; inMonth: boolean }> = [];

    for (let i = firstDayOfMonth - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i;
      const dt = new Date(viewYear, viewMonth - 1, day);
      cells.push({ day, ymd: toYmd(dt), inMonth: false });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dt = new Date(viewYear, viewMonth, day);
      cells.push({ day, ymd: toYmd(dt), inMonth: true });
    }

    const remaining = 42 - cells.length;
    for (let day = 1; day <= remaining; day++) {
      const dt = new Date(viewYear, viewMonth + 1, day);
      cells.push({ day, ymd: toYmd(dt), inMonth: false });
    }

    return cells;
  });

  const todayYmd = toYmd(new Date());

  function prevMonth() {
    if (viewMonth === 0) {
      viewMonth = 11;
      viewYear -= 1;
    } else {
      viewMonth -= 1;
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      viewMonth = 0;
      viewYear += 1;
    } else {
      viewMonth += 1;
    }
  }

  function selectDate(ymd: string) {
    value = ymd;
    open = false;
  }

  function handleWindowClick(e: MouseEvent) {
    if (open && containerEl && !containerEl.contains(e.target as Node)) {
      open = false;
    }
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === "Escape" && open) {
      open = false;
    }
  }
</script>

<svelte:window onclick={handleWindowClick} onkeydown={handleKeydown} />

<div bind:this={containerEl} class="relative">
  <button
    {id}
    type="button"
    onclick={() => (open = !open)}
    aria-haspopup="dialog"
    aria-expanded={open}
    class="flex w-full items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-sm transition-colors {open
      ? 'border-[var(--accent)] bg-[var(--bg-canvas)] text-[var(--text-primary)]'
      : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'}"
  >
    <span class="flex items-center gap-2 truncate">
      <Calendar size={14} strokeWidth={1.75} class="shrink-0 text-[var(--text-muted)]" />
      <span class="tabular-nums {value ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}">
        {formattedDisplay}
      </span>
    </span>
    <ChevronDown
      size={14}
      strokeWidth={1.75}
      class="shrink-0 text-[var(--text-muted)] transition-transform {open ? 'rotate-180 text-[var(--accent-text)]' : ''}"
    />
  </button>

  {#if open}
    <div
      role="dialog"
      aria-label="Pilih tanggal"
      class="absolute right-0 top-full z-50 mt-1.5 w-72 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3.5 shadow-2xl"
    >
      <div class="mb-3 flex items-center justify-between">
        <button
          type="button"
          onclick={prevMonth}
          aria-label="Bulan sebelumnya"
          class="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ChevronLeft size={14} strokeWidth={1.75} />
        </button>

        <span class="text-xs font-semibold text-[var(--text-primary)]">
          {MONTHS_ID[viewMonth]} {viewYear}
        </span>

        <button
          type="button"
          onclick={nextMonth}
          aria-label="Bulan berikutnya"
          class="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ChevronRight size={14} strokeWidth={1.75} />
        </button>
      </div>

      <div class="mb-1.5 grid grid-cols-7 text-center">
        {#each WEEKDAYS as wd}
          <span class="py-1 text-[10px] font-medium text-[var(--text-muted)]">{wd}</span>
        {/each}
      </div>

      <div class="grid grid-cols-7 gap-1">
        {#each calendarDays as cell}
          {@const isSelected = cell.ymd === value}
          {@const isToday = cell.ymd === todayYmd}
          <button
            type="button"
            onclick={() => selectDate(cell.ymd)}
            class="flex h-8 w-full items-center justify-center rounded-md font-mono text-xs tabular-nums transition-colors {isSelected
              ? 'bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
              : isToday
                ? 'border border-[var(--accent-text)]/50 bg-[var(--accent-subtle)] font-semibold text-[var(--accent-text)]'
                : cell.inMonth
                  ? 'text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                  : 'text-[var(--text-muted)]/50 hover:bg-[var(--bg-hover)]'}"
          >
            {cell.day}
          </button>
        {/each}
      </div>

      <div class="mt-3 flex items-center justify-between border-t border-[var(--border-hairline)] pt-2.5">
        <span class="font-mono text-[10px] text-[var(--text-muted)]">{value || "-"}</span>
        <button
          type="button"
          onclick={() => selectDate(todayYmd)}
          class="rounded-md bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-text)] hover:bg-[var(--bg-hover)] transition-colors"
        >
          Today
        </button>
      </div>
    </div>
  {/if}
</div>
