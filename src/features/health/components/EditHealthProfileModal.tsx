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
            className="rounded-lg border border-[#2b2119] px-4 py-2 text-xs text-[#a89a8a] transition-colors hover:bg-[#2b2119] hover:text-[#f0c896]"
          >
            Batal
          </button>
          <button
            onClick={handleSubmit}
            disabled={updateProfileMutation.isPending}
            className="rounded-lg bg-[#e8a33d] px-4 py-2 text-xs font-semibold text-black transition-colors hover:bg-[#d4922c] disabled:opacity-50"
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
            <label className="text-xs font-medium text-[#a89a8a]">Tanggal Lahir</label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-2 text-xs text-[#f0c896] outline-none focus:border-[#e8a33d]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#a89a8a]">Jenis Kelamin</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-2 text-xs text-[#f0c896] outline-none focus:border-[#e8a33d]"
            >
              <option value="male">Laki-laki</option>
              <option value="female">Perempuan</option>
            </select>
          </div>
        </div>

        {/* Golongan Darah & Target Berat */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-[#a89a8a]">Golongan Darah</label>
            <select
              value={bloodType}
              onChange={(e) => setBloodType(e.target.value)}
              className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-2 text-xs text-[#f0c896] outline-none focus:border-[#e8a33d]"
            >
              <option value="A">A</option>
              <option value="B">B</option>
              <option value="AB">AB</option>
              <option value="O">O</option>
              <option value="OTHER">Lainnya / Tidak Tahu</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#a89a8a]">Target Berat Badan (kg)</label>
            <input
              type="number"
              step="0.1"
              value={targetWeightKg}
              onChange={(e) => setTargetWeightKg(e.target.value)}
              placeholder="Contoh: 65"
              className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-2 text-xs text-[#f0c896] placeholder-[#a89a8a]/40 outline-none focus:border-[#e8a33d]"
            />
          </div>
        </div>

        {/* Tinggi & Berat Saat Ini */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-[#a89a8a]">Tinggi Badan (cm)</label>
            <input
              type="number"
              step="0.5"
              required
              value={heightCm}
              onChange={(e) => setHeightCm(Number(e.target.value))}
              placeholder="Contoh: 172"
              className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-2 text-xs text-[#f0c896] outline-none focus:border-[#e8a33d]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#a89a8a]">Berat Badan Saat Ini (kg)</label>
            <input
              type="number"
              step="0.1"
              required
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              placeholder="Contoh: 68.5"
              className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-2 text-xs text-[#f0c896] outline-none focus:border-[#e8a33d]"
            />
          </div>
        </div>

        {/* Alergi & Catatan Medis */}
        <div className="space-y-1">
          <label className="text-xs font-medium text-[#a89a8a]">
            Alergi Makanan / Obat / Riwayat Medis
          </label>
          <input
            type="text"
            value={allergies}
            onChange={(e) => setAllergies(e.target.value)}
            placeholder="Contoh: Alergi Seafood, Asma ringan..."
            className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-2 text-xs text-[#f0c896] placeholder-[#a89a8a]/40 outline-none focus:border-[#e8a33d]"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-[#a89a8a]">Catatan Tambahan</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Rencana diet, suplemen rutin, dsb..."
            className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-2 text-xs text-[#f0c896] placeholder-[#a89a8a]/40 outline-none focus:border-[#e8a33d]"
          />
        </div>
      </form>
    </Modal>
  );
}
