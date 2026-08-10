// src/features/health/components/AddObligationModal.tsx
import React, { useState } from "react";
import Modal from "@/components/Modal";
import type { ObligationCategory, ObligationFrequency } from "../types/health.types";
import { useCreateObligationMutation } from "../hooks/useHealthQueries";
import { toast } from "@lib/toast";

interface AddObligationModalProps {
  open: boolean;
  onClose: () => void;
}

export default function AddObligationModal({ open, onClose }: AddObligationModalProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ObligationCategory>("routine");
  const [frequency, setFrequency] = useState<ObligationFrequency>("once");
  const [targetCount, setTargetCount] = useState(1);
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");

  const createMutation = useCreateObligationMutation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Nama kewajiban harus diisi");
      return;
    }

    createMutation.mutate(
      {
        title: title.trim(),
        category,
        frequency,
        targetCount: Number(targetCount) || 1,
        dueDate: dueDate ? dueDate : null,
        notes: notes.trim() || null,
      },
      {
        onSuccess: () => {
          toast.success("Kewajiban kesehatan berhasil ditambahkan");
          setTitle("");
          setCategory("routine");
          setFrequency("once");
          setTargetCount(1);
          setDueDate("");
          setNotes("");
          onClose();
        },
        onError: (err) => toast.error(err.message || "Gagal menambahkan kewajiban"),
      }
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Tambah Kewajiban & Rutinitas Sehat"
      width="max-w-lg"
      footer={
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#2b2119] px-4 py-2 text-xs text-[#a89a8a] transition-colors hover:bg-[#2b2119] hover:text-[#f0c896]"
          >
            Batal
          </button>
          <button
            onClick={handleSubmit}
            disabled={createMutation.isPending}
            className="rounded-lg bg-[#e8a33d] px-4 py-2 text-xs font-semibold text-black transition-colors hover:bg-[#d4922c] disabled:opacity-50"
          >
            {createMutation.isPending ? "Menyimpan..." : "Simpan Kewajiban"}
          </button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div className="space-y-1">
          <label className="text-xs font-medium text-[#a89a8a]">
            Nama Kewajiban / Rutinitas <span className="text-[#c23417]">*</span>
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Tambal Gigi di Dokter, Lari 2x Seminggu, Medical Check-up..."
            className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-2 text-xs text-[#f0c896] placeholder-[#a89a8a]/40 outline-none focus:border-[#e8a33d]"
          />
        </div>

        {/* Category & Frequency */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-[#a89a8a]">Kategori</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ObligationCategory)}
              className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-2 text-xs text-[#f0c896] outline-none focus:border-[#e8a33d]"
            >
              <option value="routine">Rutinitas Harian / Umum</option>
              <option value="appointment">Janji Temu / Jadwal Dokter</option>
              <option value="habit">Olahraga / Kebiasaan Sehat</option>
              <option value="medical">Tindakan Medis / Perawatan</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#a89a8a]">Frekuensi Target</label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as ObligationFrequency)}
              className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-2 text-xs text-[#f0c896] outline-none focus:border-[#e8a33d]"
            >
              <option value="once">Sekali Saja (Janji / Tugas Tertentu)</option>
              <option value="daily">Setiap Hari (Harian)</option>
              <option value="weekly">Mingguan (x per Minggu)</option>
              <option value="monthly">Bulanan (x per Bulan)</option>
              <option value="yearly">Tahunan (Medical Check-up)</option>
            </select>
          </div>
        </div>

        {/* Target Count & Due Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {frequency === "weekly" || frequency === "monthly" ? (
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#a89a8a]">
                Jumlah Target ({frequency === "weekly" ? "Per Minggu" : "Per Bulan"})
              </label>
              <input
                type="number"
                min="1"
                max="30"
                value={targetCount}
                onChange={(e) => setTargetCount(Number(e.target.value))}
                className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-2 text-xs text-[#f0c896] outline-none focus:border-[#e8a33d]"
              />
            </div>
          ) : null}

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#a89a8a]">Batas Waktu / Tanggal Janji</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-2 text-xs text-[#f0c896] outline-none focus:border-[#e8a33d]"
            />
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-1">
          <label className="text-xs font-medium text-[#a89a8a]">Catatan Tambahan</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Contoh: Jadwal dokter gigi drg. Andi di RS Medika..."
            className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-2 text-xs text-[#f0c896] placeholder-[#a89a8a]/40 outline-none focus:border-[#e8a33d]"
          />
        </div>
      </form>
    </Modal>
  );
}
