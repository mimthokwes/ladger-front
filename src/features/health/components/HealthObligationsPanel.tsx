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
  useDeleteObligationMutation,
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
          {/* Quick Filter Tabs */}
          <div data-lenis-prevent className="flex items-center gap-1 rounded-lg border border-[#2b2119] bg-[#14100a] p-0.5 sm:p-1 overflow-x-auto">
            <button
              onClick={() => setFilterCategory("ALL")}
              className={`rounded-md px-2 py-0.5 text-[10px] sm:text-xs font-semibold transition-colors ${
                filterCategory === "ALL"
                  ? "bg-[#e8a33d] text-black"
                  : "text-[#a89a8a] hover:text-[#f0c896]"
              }`}
            >
              Semua ({obligations.length})
            </button>
            <button
              onClick={() => setFilterCategory("PENDING")}
              className={`rounded-md px-2 py-0.5 text-[10px] sm:text-xs font-semibold transition-colors ${
                filterCategory === "PENDING"
                  ? "bg-[#e8a33d] text-black"
                  : "text-[#a89a8a] hover:text-[#f0c896]"
              }`}
            >
              Perlu Dipenuhi ({pendingCount})
            </button>
            <button
              onClick={() => setFilterCategory("COMPLETED")}
              className={`rounded-md px-2 py-0.5 text-[10px] sm:text-xs font-semibold transition-colors ${
                filterCategory === "COMPLETED"
                  ? "bg-[#5fae9d] text-black"
                  : "text-[#a89a8a] hover:text-[#f0c896]"
              }`}
            >
              Selesai ({completedCount})
            </button>
          </div>

          <button
            onClick={onOpenAddModal}
            className="flex items-center gap-1 rounded-lg bg-[#e8a33d] px-3 py-1 text-xs font-semibold text-black transition-colors hover:bg-[#d4922c]"
          >
            <Plus size={13} /> Tambah Kewajiban
          </button>
        </div>
      }
    >
      {isLoading ? (
        <div className="py-12 text-center text-xs text-[#a89a8a]">Memuat daftar kewajiban...</div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="Belum ada target kesehatan"
          description="Tambahkan kewajiban seperti Tambal Gigi, Lari 2x Seminggu, atau Medical Check-up untuk melacak rutinitas sehat Anda."
          action={
            <button
              onClick={onOpenAddModal}
              className="mt-2 rounded-lg bg-[#e8a33d] px-3.5 py-1.5 text-xs font-semibold text-black"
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
                className={`group flex items-center justify-between gap-3 rounded-xl border p-3 sm:p-3.5 transition-all ${
                  item.isCompleted
                    ? "border-[#2b2119]/50 bg-[#14100a]/50 opacity-70"
                    : "border-[#2b2119] bg-[#14100a] hover:border-[#e8a33d]/50"
                }`}
              >
                {/* Checkbox & Title */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <button
                    onClick={() => handleToggle(item)}
                    disabled={toggleMutation.isPending}
                    className="text-[#e8a33d] hover:scale-110 transition-transform flex-shrink-0"
                    title={item.isCompleted ? "Tandai belum selesai" : "Tandai sudah selesai"}
                  >
                    {item.isCompleted ? (
                      <CheckSquare size={20} className="text-[#5fae9d]" />
                    ) : (
                      <Square size={20} className="text-[#a89a8a] group-hover:text-[#e8a33d]" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-xs sm:text-sm font-bold truncate ${
                          item.isCompleted
                            ? "text-[#a89a8a] line-through"
                            : "text-[#f0c896] group-hover:text-[#e8a33d] transition-colors"
                        }`}
                      >
                        {item.title}
                      </span>

                      {/* Category Badge */}
                      <span className="flex items-center gap-1 rounded bg-[#2b2119] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#a89a8a]">
                        <Icon size={10} />
                        {CATEGORY_LABELS[item.category] || item.category}
                      </span>

                      {/* Frequency Badge */}
                      {item.frequency !== "once" && (
                        <span className="rounded bg-[#e8a33d]/15 px-1.5 py-0.5 text-[9px] font-medium text-[#e8a33d]">
                          {item.frequency === "daily" && "Harian"}
                          {item.frequency === "weekly" && `${item.targetCount}x / Minggu`}
                          {item.frequency === "monthly" && `${item.targetCount}x / Bulan`}
                          {item.frequency === "yearly" && "Tahunan"}
                        </span>
                      )}
                    </div>

                    {item.notes && (
                      <p className="mt-0.5 text-[11px] text-[#a89a8a] line-clamp-1">
                        {item.notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right Meta: Due Date & Actions */}
                <div className="flex items-center gap-3 flex-shrink-0">
                  {item.dueDate && (
                    <div className="hidden sm:flex items-center gap-1 text-[11px] text-[#a89a8a]">
                      <Calendar size={11} className="text-[#e8a33d]" />
                      <span>Batas: {formatDate(item.dueDate)}</span>
                    </div>
                  )}

                  <button
                    onClick={() => onDeleteRequest(item)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-[#a89a8a] transition-colors hover:bg-[#2b2119] hover:text-[#c23417]"
                    title="Hapus kewajiban"
                  >
                    <Trash2 size={13} />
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
