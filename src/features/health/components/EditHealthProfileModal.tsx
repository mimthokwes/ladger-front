// src/features/health/components/EditHealthProfileModal.tsx
import React, { useState, useEffect } from "react";
import Modal from "@/components/Modal";
import type { HealthProfile } from "../types/health.types";
import { useUpdateHealthProfileMutation } from "../hooks/useHealthQueries";
import { toast } from "@lib/toast";

interface EditHealthProfileModalProps {
  open: boolean;
  onClose: () => void;
  profile: HealthProfile | null;
}

export default function EditHealthProfileModal({
  open,
  onClose,
  profile,
}: EditHealthProfileModalProps) {
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("male");
  const [bloodType, setBloodType] = useState("O");
  const [heightCm, setHeightCm] = useState(170);
  const [weightKg, setWeightKg] = useState(65);
  const [targetWeightKg, setTargetWeightKg] = useState<string>("");
  const [allergies, setAllergies] = useState("");
  const [notes, setNotes] = useState("");

  const updateProfileMutation = useUpdateHealthProfileMutation();

  useEffect(() => {
    if (profile) {
      setBirthDate(profile.birthdayDetails.formattedBirthDate || "");
      setGender(profile.gender || "male");
      setBloodType(profile.bloodType || "O");
      setHeightCm(profile.heightCm || 170);
      setWeightKg(profile.weightKg || 65);
      setTargetWeightKg(profile.targetWeightKg ? String(profile.targetWeightKg) : "");
      setAllergies(profile.allergies || "");
      setNotes(profile.notes || "");
    }
  }, [profile, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (heightCm <= 0 || weightKg <= 0) {
      toast.error("Tinggi dan berat badan harus lebih dari 0");
      return;
    }

    updateProfileMutation.mutate(
      {
        birthDate: birthDate ? birthDate : null,
        gender,
        bloodType,
        heightCm: Number(heightCm),
        weightKg: Number(weightKg),
        targetWeightKg: targetWeightKg ? Number(targetWeightKg) : null,
        allergies: allergies.trim() || null,
        notes: notes.trim() || null,
      },
      {
        onSuccess: () => {
          toast.success("Profil kesehatan berhasil diperbarui");
          onClose();
        },
        onError: (err) => {
          toast.error(err.message || "Gagal memperbarui profil kesehatan");
        },
      }
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit Profil Kesehatan & Fisik"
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
            disabled={updateProfileMutation.isPending}
            className="liquid-glass-btn-primary px-5 py-2 text-xs font-black text-white shadow-md disabled:opacity-50 cursor-pointer"
          >
            {updateProfileMutation.isPending ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Tanggal Lahir & Gender */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400">Tanggal Lahir</label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400">Jenis Kelamin</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
            >
              <option value="male" className="bg-slate-900 text-white">Laki-laki</option>
              <option value="female" className="bg-slate-900 text-white">Perempuan</option>
            </select>
          </div>
        </div>

        {/* Golongan Darah & Target Berat */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400">Golongan Darah</label>
            <select
              value={bloodType}
              onChange={(e) => setBloodType(e.target.value)}
              className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
            >
              <option value="A" className="bg-slate-900 text-white">A</option>
              <option value="B" className="bg-slate-900 text-white">B</option>
              <option value="AB" className="bg-slate-900 text-white">AB</option>
              <option value="O" className="bg-slate-900 text-white">O</option>
              <option value="OTHER" className="bg-slate-900 text-white">Lainnya / Tidak Tahu</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400">Target Berat Badan (kg)</label>
            <input
              type="number"
              step="0.1"
              value={targetWeightKg}
              onChange={(e) => setTargetWeightKg(e.target.value)}
              placeholder="e.g. 68.0"
              className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
            />
          </div>
        </div>

        {/* Tinggi & Berat Awal / Saat Ini */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400">Tinggi Badan (cm)</label>
            <input
              type="number"
              value={heightCm}
              onChange={(e) => setHeightCm(Number(e.target.value))}
              className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400">Berat Badan Saat Ini (kg)</label>
            <input
              type="number"
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
            />
          </div>
        </div>

        {/* Alergi */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-400">Riwayat Alergi</label>
          <input
            type="text"
            value={allergies}
            onChange={(e) => setAllergies(e.target.value)}
            placeholder="Contoh: Alergi Seafood, Asma ringan..."
            className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-400">Catatan Tambahan</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Rencana diet, suplemen rutin, dsb..."
            className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
          />
        </div>
      </form>
    </Modal>
  );
}
