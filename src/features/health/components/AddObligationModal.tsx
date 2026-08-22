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
            className="liquid-glass-btn-secondary px-4 py-2 text-xs font-bold text-slate-300 cursor-pointer"
          >
            Batal
          </button>
          <button
            onClick={handleSubmit}
            disabled={createMutation.isPending}
            className="liquid-glass-btn-primary px-5 py-2 text-xs font-black text-white shadow-md disabled:opacity-50 cursor-pointer"
          >
            {createMutation.isPending ? "Menyimpan..." : "Simpan Kewajiban"}
          </button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-400">
            Nama Kewajiban / Rutinitas <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Tambal Gigi di Dokter, Lari 2x Seminggu, Medical Check-up..."
            className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
          />
        </div>

        {/* Category & Frequency */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400">Kategori</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ObligationCategory)}
              className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
            >
              <option value="routine" className="bg-slate-900 text-white">Rutinitas Harian / Umum</option>
              <option value="appointment" className="bg-slate-900 text-white">Janji Temu / Jadwal Dokter</option>
              <option value="habit" className="bg-slate-900 text-white">Olahraga / Kebiasaan Sehat</option>
              <option value="medical" className="bg-slate-900 text-white">Tindakan Medis / Perawatan</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400">Frekuensi Target</label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as ObligationFrequency)}
              className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
            >
              <option value="once" className="bg-slate-900 text-white">Sekali Saja (Janji / Tugas Tertentu)</option>
              <option value="daily" className="bg-slate-900 text-white">Setiap Hari (Harian)</option>
              <option value="weekly" className="bg-slate-900 text-white">Mingguan (x per Minggu)</option>
              <option value="monthly" className="bg-slate-900 text-white">Bulanan (x per Bulan)</option>
              <option value="yearly" className="bg-slate-900 text-white">Tahunan (Medical Check-up)</option>
            </select>
          </div>
        </div>

        {/* Target Count & Due Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {frequency === "weekly" || frequency === "monthly" ? (
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400">
                Jumlah Target ({frequency === "weekly" ? "Per Minggu" : "Per Bulan"})
              </label>
              <input
                type="number"
                min="1"
                max="30"
                value={targetCount}
                onChange={(e) => setTargetCount(Number(e.target.value))}
                className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
              />
            </div>
          ) : (
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400">Target Tanggal / Batas Waktu</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
              />
            </div>
          )}

          {frequency === "weekly" || frequency === "monthly" ? (
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400">Target Tanggal / Batas Waktu</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
              />
            </div>
          ) : null}
        </div>

        {/* Notes */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-400">Catatan Tambahan</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Contoh: Bawa kartu asuransi, estimasi biaya 500rb..."
            className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
          />
        </div>
      </form>
    </Modal>
  );
}
