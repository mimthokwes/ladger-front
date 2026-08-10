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
            className="rounded-lg border border-[#2b2119] px-4 py-2 text-xs text-[#a89a8a] transition-colors hover:bg-[#2b2119] hover:text-[#f0c896]"
          >
            Batal
          </button>
          <button
            onClick={handleSubmit}
            disabled={createLogMutation.isPending}
            className="rounded-lg bg-[#e8a33d] px-4 py-2 text-xs font-semibold text-black transition-colors hover:bg-[#d4922c] disabled:opacity-50"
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
            <label className="text-xs font-medium text-[#a89a8a]">
              Berat Badan (kg) <span className="text-[#c23417]">*</span>
            </label>
            <input
              type="number"
              step="0.1"
              required
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              placeholder="Contoh: 68.2"
              className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-2 text-xs text-[#f0c896] outline-none focus:border-[#e8a33d]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#a89a8a]">Tanggal Timbang</label>
            <input
              type="date"
              value={loggedAt}
              onChange={(e) => setLoggedAt(e.target.value)}
              className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-2 text-xs text-[#f0c896] outline-none focus:border-[#e8a33d]"
            />
          </div>
        </div>

        {/* Tekanan Darah & Detak Jantung (Opsional) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-[#a89a8a]">Tekanan Darah (Opsional)</label>
            <input
              type="text"
              value={bloodPressure}
              onChange={(e) => setBloodPressure(e.target.value)}
              placeholder="Contoh: 120/80"
              className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-2 text-xs text-[#f0c896] placeholder-[#a89a8a]/40 outline-none focus:border-[#e8a33d]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#a89a8a]">Detak Jantung (bpm)</label>
            <input
              type="number"
              value={heartRate}
              onChange={(e) => setHeartRate(e.target.value)}
              placeholder="Contoh: 72"
              className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-2 text-xs text-[#f0c896] placeholder-[#a89a8a]/40 outline-none focus:border-[#e8a33d]"
            />
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-1">
          <label className="text-xs font-medium text-[#a89a8a]">Catatan Kondisi / Pola Makan</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Contoh: Setelah olahraga pagi, puasa 12 jam..."
            className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-2 text-xs text-[#f0c896] placeholder-[#a89a8a]/40 outline-none focus:border-[#e8a33d]"
          />
        </div>
      </form>
    </Modal>
  );
}
