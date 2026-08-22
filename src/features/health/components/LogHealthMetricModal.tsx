// src/features/health/components/LogHealthMetricModal.tsx
import React, { useState } from "react";
import Modal from "@/components/Modal";
import { useCreateHealthLogMutation } from "../hooks/useHealthQueries";
import { toast } from "@lib/toast";

interface LogHealthMetricModalProps {
  open: boolean;
  onClose: () => void;
  currentHeight?: number;
  currentWeight?: number;
}

export default function LogHealthMetricModal({
  open,
  onClose,
  currentHeight = 170,
  currentWeight = 65,
}: LogHealthMetricModalProps) {
  const [weightKg, setWeightKg] = useState<number>(currentWeight);
  const [bloodPressure, setBloodPressure] = useState("");
  const [heartRate, setHeartRate] = useState<string>("");
  const [loggedAt, setLoggedAt] = useState(new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");

  const createLogMutation = useCreateHealthLogMutation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!weightKg || weightKg <= 0) {
      toast.error("Berat badan harus lebih dari 0");
      return;
    }

    createLogMutation.mutate(
      {
        loggedAt,
        weightKg: Number(weightKg),
        heightCm: currentHeight,
        bloodPressure: bloodPressure.trim() || null,
        heartRate: heartRate ? Number(heartRate) : null,
        notes: notes.trim() || null,
      },
      {
        onSuccess: () => {
          toast.success("Catatan timbangan berhasil disimpan");
          onClose();
        },
        onError: (err) => toast.error(err.message || "Gagal mencatat log"),
      }
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Catat Timbangan & Log Kesehatan"
      width="max-w-md"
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
            disabled={createLogMutation.isPending}
            className="liquid-glass-btn-primary px-5 py-2 text-xs font-black text-white shadow-md disabled:opacity-50 cursor-pointer"
          >
            {createLogMutation.isPending ? "Menyimpan..." : "Simpan Timbangan"}
          </button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Berat Badan & Tanggal */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400">
              Berat Badan (kg) <span className="text-rose-400">*</span>
            </label>
            <input
              type="number"
              step="0.1"
              required
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              placeholder="Contoh: 68.2"
              className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400">Tanggal Timbang</label>
            <input
              type="date"
              value={loggedAt}
              onChange={(e) => setLoggedAt(e.target.value)}
              className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
            />
          </div>
        </div>

        {/* Tekanan Darah & Detak Jantung (Opsional) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400">Tekanan Darah (Opsional)</label>
            <input
              type="text"
              value={bloodPressure}
              onChange={(e) => setBloodPressure(e.target.value)}
              placeholder="Contoh: 120/80"
              className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400">Detak Jantung (bpm)</label>
            <input
              type="number"
              value={heartRate}
              onChange={(e) => setHeartRate(e.target.value)}
              placeholder="Contoh: 72"
              className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
            />
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-400">Catatan Kondisi / Pola Makan</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Contoh: Setelah olahraga pagi, puasa 12 jam..."
            className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
          />
        </div>
      </form>
    </Modal>
  );
}
