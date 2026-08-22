// src/features/health/components/HealthObligationsPanel.tsx
import { useState } from "react";
import {
  CheckSquare,
  Square,
  Plus,
  Calendar,
  Trash2,
  Stethoscope,
  Activity,
  Flame,
  Clock,
} from "lucide-react";
import SectionPanel from "@/components/SectionPanel";
import EmptyState from "@/components/EmptyState";
import type { HealthObligation, ObligationCategory } from "../types/health.types";
import {
  useToggleObligationMutation,
} from "../hooks/useHealthQueries";
import { toast } from "@lib/toast";
import { formatDate } from "@utils/format";

interface HealthObligationsPanelProps {
  obligations: HealthObligation[];
  isLoading: boolean;
  onOpenAddModal: () => void;
  onDeleteRequest: (obligation: HealthObligation) => void;
}

const CATEGORY_ICONS: Record<ObligationCategory, any> = {
  routine: Clock,
  appointment: Stethoscope,
  habit: Flame,
  medical: Activity,
};

const CATEGORY_LABELS: Record<ObligationCategory, string> = {
  routine: "Rutinitas",
  appointment: "Jadwal Medis",
  habit: "Olahraga / Habit",
  medical: "Tindakan Medis",
};

export default function HealthObligationsPanel({
  obligations,
  isLoading,
  onOpenAddModal,
  onDeleteRequest,
}: HealthObligationsPanelProps) {
  const [filterCategory, setFilterCategory] = useState<string>("ALL");

  const toggleMutation = useToggleObligationMutation();

  const handleToggle = (item: HealthObligation) => {
    toggleMutation.mutate(item.id, {
      onSuccess: (updated) => {
        if (updated.isCompleted) {
          toast.success(`Selamat! "${item.title}" berhasil dipenuhi.`);
        } else {
          toast.info(`"${item.title}" ditandai belum selesai.`);
        }
      },
      onError: (err) => toast.error(err.message),
    });
  };

  const filtered = obligations.filter((o) => {
    if (filterCategory === "ALL") return true;
    if (filterCategory === "COMPLETED") return o.isCompleted;
    if (filterCategory === "PENDING") return !o.isCompleted;
    return o.category === filterCategory;
  });

  const pendingCount = obligations.filter((o) => !o.isCompleted).length;
  const completedCount = obligations.filter((o) => o.isCompleted).length;

  return (
    <SectionPanel
      title="Kewajiban & Rutinitas Sehat"
      action={
        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Filter Tabs with Liquid Glass Pills */}
          <div data-lenis-prevent className="flex items-center gap-1 rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] p-1 overflow-x-auto">
            <button
              onClick={() => setFilterCategory("ALL")}
              className={`rounded-full px-3 py-1 text-[10px] sm:text-xs font-bold transition-all cursor-pointer ${
                filterCategory === "ALL"
                  ? "liquid-glass-btn-primary text-white shadow-sm"
                  : "text-slate-400 hover:text-[var(--text-h)]"
              }`}
            >
              Semua ({obligations.length})
            </button>
            <button
              onClick={() => setFilterCategory("PENDING")}
              className={`rounded-full px-3 py-1 text-[10px] sm:text-xs font-bold transition-all cursor-pointer ${
                filterCategory === "PENDING"
                  ? "liquid-glass-btn-primary text-white shadow-sm"
                  : "text-slate-400 hover:text-[var(--text-h)]"
              }`}
            >
              Perlu Dipenuhi ({pendingCount})
            </button>
            <button
              onClick={() => setFilterCategory("COMPLETED")}
              className={`rounded-full px-3 py-1 text-[10px] sm:text-xs font-bold transition-all cursor-pointer ${
                filterCategory === "COMPLETED"
                  ? "border border-emerald-500/40 bg-emerald-500/20 text-emerald-400 shadow-sm"
                  : "text-slate-400 hover:text-[var(--text-h)]"
              }`}
            >
              Selesai ({completedCount})
            </button>
          </div>

          <button
            onClick={onOpenAddModal}
            className="liquid-glass-btn-primary flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white shadow-md cursor-pointer"
          >
            <Plus size={13} /> Tambah Kewajiban
          </button>
        </div>
      }
    >
      {isLoading ? (
        <div className="py-12 text-center text-xs text-slate-400">Memuat daftar kewajiban...</div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="Belum ada target kesehatan"
          description="Tambahkan kewajiban seperti Tambal Gigi, Lari 2x Seminggu, atau Medical Check-up untuk melacak rutinitas sehat Anda."
          action={
            <button
              onClick={onOpenAddModal}
              className="liquid-glass-btn-primary mt-2 flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white shadow-md cursor-pointer"
            >
              Tambah Target Pertama
            </button>
          }
        />
      ) : (
        <div className="space-y-2.5">
          {filtered.map((item) => {
            const Icon = CATEGORY_ICONS[item.category] || Activity;
            return (
              <div
                key={item.id}
                className={`group flex items-center justify-between gap-3 rounded-2xl border p-3.5 sm:p-4 transition-all shadow-sm ${
                  item.isCompleted
                    ? "border-[var(--glass-border)] bg-[var(--glass-bg)] opacity-60"
                    : "border-[var(--glass-border)] bg-[var(--glass-bg)] hover:bg-[var(--glass-bg-hover)] hover:border-sky-400/40"
                }`}
              >
                {/* Checkbox & Title */}
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <button
                    onClick={() => handleToggle(item)}
                    disabled={toggleMutation.isPending}
                    className="text-sky-400 hover:scale-110 transition-transform flex-shrink-0 cursor-pointer"
                    title={item.isCompleted ? "Tandai belum selesai" : "Tandai sudah selesai"}
                  >
                    {item.isCompleted ? (
                      <CheckSquare size={20} className="text-emerald-400" />
                    ) : (
                      <Square size={20} className="text-slate-400 group-hover:text-sky-400" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-xs sm:text-sm font-bold truncate ${
                          item.isCompleted
                            ? "text-slate-500 line-through"
                            : "text-[var(--text-h)] group-hover:text-sky-400 transition-colors"
                        }`}
                      >
                        {item.title}
                      </span>

                      {/* Category Badge */}
                      <span className="flex items-center gap-1 rounded-md border border-[var(--glass-border)] bg-[var(--glass-bg)] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                        <Icon size={10} />
                        {CATEGORY_LABELS[item.category] || item.category}
                      </span>

                      {/* Frequency Badge */}
                      {item.frequency !== "once" && (
                        <span className="rounded-md border border-indigo-500/30 bg-indigo-500/15 px-2 py-0.5 text-[9px] font-bold text-indigo-400">
                          {item.frequency === "daily" && "Harian"}
                          {item.frequency === "weekly" && `${item.targetCount}x / Minggu`}
                          {item.frequency === "monthly" && `${item.targetCount}x / Bulan`}
                          {item.frequency === "yearly" && "Tahunan"}
                        </span>
                      )}
                    </div>

                    {item.notes && (
                      <p className="mt-1 text-[11px] text-slate-400 line-clamp-1 leading-relaxed">
                        {item.notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right Meta: Due Date & Actions */}
                <div className="flex items-center gap-3 flex-shrink-0">
                  {item.dueDate && (
                    <div className="hidden sm:flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                      <Calendar size={12} className="text-sky-400" />
                      <span>Batas: {formatDate(item.dueDate)}</span>
                    </div>
                  )}

                  <button
                    onClick={() => onDeleteRequest(item)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-400 cursor-pointer"
                    title="Hapus kewajiban"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </SectionPanel>
  );
}
