// src/pages/HealthPages.tsx
import { useState } from "react";
import { HeartPulse, Plus, Scale } from "lucide-react";

import PageHeader from "@/components/PageHeader";
import ConfirmDeleteModal from "@/components/ConfirmDeleteModal";
import { useMeQuery } from "@features/dashboard/hooks/useUser";
import {
  useHealthProfileQuery,
  useHealthLogsQuery,
  useHealthObligationsQuery,
  useDeleteObligationMutation,
} from "@features/health/hooks/useHealthQueries";
import type { HealthObligation } from "@features/health/types/health.types";
import { toast } from "@lib/toast";

import BirthdayGreetingBanner from "@features/health/components/BirthdayGreetingBanner";
import HealthStatRow from "@features/health/components/HealthStatRow";
import BMICard from "@features/health/components/BMICard";
import HealthProfileCard from "@features/health/components/HealthProfileCard";
import HealthObligationsPanel from "@features/health/components/HealthObligationsPanel";
import WeightTrendChart from "@features/health/components/WeightTrendChart";
import EditHealthProfileModal from "@features/health/components/EditHealthProfileModal";
import LogHealthMetricModal from "@features/health/components/LogHealthMetricModal";
import AddObligationModal from "@features/health/components/AddObligationModal";

export default function HealthPages() {
  const { data: userData } = useMeQuery();
  const { data: profile, isLoading: isProfileLoading } = useHealthProfileQuery();
  const { data: logs = [], isLoading: isLogsLoading } = useHealthLogsQuery();
  const { data: obligations = [], isLoading: isObligationsLoading } = useHealthObligationsQuery();

  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [logWeightOpen, setLogWeightOpen] = useState(false);
  const [addObligationOpen, setAddObligationOpen] = useState(false);
  const [obligationToDelete, setObligationToDelete] = useState<HealthObligation | null>(null);

  const deleteObligationMutation = useDeleteObligationMutation();

  const handleConfirmDeleteObligation = () => {
    if (!obligationToDelete) return;
    deleteObligationMutation.mutate(obligationToDelete.id, {
      onSuccess: () => {
        toast.success(`Kewajiban "${obligationToDelete.title}" berhasil dihapus`);
        setObligationToDelete(null);
      },
      onError: (err) => toast.error(err.message),
    });
  };

  const userName = userData?.user.name || "Pengguna";

  return (
    <div className="min-h-full space-y-4 sm:space-y-6 bg-[#0d0a08] p-3.5 sm:p-6 lg:p-8">
      {/* Page Header */}
      <PageHeader
        title="Health & Wellness"
        subtitle="Rekam kesehatan fisik, BMI, perayaan ulang tahun & checklist rutinitas sehat"
        action={
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLogWeightOpen(true)}
              className="flex items-center gap-1.5 rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-1.5 text-xs text-[#f0c896] transition-colors hover:border-[#e8a33d]"
            >
              <Scale size={13} className="text-[#e8a33d]" />
              Catat Timbangan
            </button>
            <button
              onClick={() => setAddObligationOpen(true)}
              className="flex items-center gap-1.5 rounded-lg bg-[#e8a33d] px-3.5 py-1.5 text-xs font-semibold text-black transition-colors hover:bg-[#d4922c]"
            >
              <Plus size={13} />
              Tambah Kewajiban
            </button>
          </div>
        }
      />

      {/* Birthday Celebration or Countdown Banner */}
      {profile && (
        <BirthdayGreetingBanner
          birthdayDetails={profile.birthdayDetails}
          userName={userName}
          onEditBirthDate={() => setEditProfileOpen(true)}
        />
      )}

      {/* Stat Row 2x2 on Mobile */}
      {profile ? (
        <HealthStatRow profile={profile} obligations={obligations} logs={logs} />
      ) : isProfileLoading ? (
        <div className="h-28 rounded-2xl border border-[#2b2119] bg-[#14100a] animate-pulse" />
      ) : null}

      {/* Primary Health Overview Grid: BMI Card & Profile Card */}
      {profile && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Visual BMI Gauge & Warning Alert */}
          <BMICard
            bmiEvaluation={profile.bmiEvaluation}
            heightCm={profile.heightCm}
            weightKg={profile.weightKg}
            onOpenLogWeight={() => setLogWeightOpen(true)}
          />

          {/* User Physical Profile & Medical Notes */}
          <HealthProfileCard
            profile={profile}
            userName={userName}
            onEdit={() => setEditProfileOpen(true)}
          />
        </div>
      )}

      {/* Weight & BMI Trend History Chart */}
      <WeightTrendChart logs={logs} onOpenLogModal={() => setLogWeightOpen(true)} />

      {/* Health Obligations & Habits Checklist */}
      <HealthObligationsPanel
        obligations={obligations}
        isLoading={isObligationsLoading}
        onOpenAddModal={() => setAddObligationOpen(true)}
        onDeleteRequest={(item) => setObligationToDelete(item)}
      />

      {/* Edit Health Profile Modal */}
      <EditHealthProfileModal
        open={editProfileOpen}
        onClose={() => setEditProfileOpen(false)}
        profile={profile || null}
      />

      {/* Log Weight Metric Modal */}
      <LogHealthMetricModal
        open={logWeightOpen}
        onClose={() => setLogWeightOpen(false)}
        currentHeight={profile?.heightCm || 170}
        currentWeight={profile?.weightKg || 65}
      />

      {/* Add Obligation Modal */}
      <AddObligationModal
        open={addObligationOpen}
        onClose={() => setAddObligationOpen(false)}
      />

      {/* Delete Obligation Confirmation Modal */}
      <ConfirmDeleteModal
        open={!!obligationToDelete}
        onClose={() => setObligationToDelete(null)}
        onConfirm={handleConfirmDeleteObligation}
        title="Hapus Kewajiban Sehat"
        itemName={obligationToDelete?.title}
        description={`Apakah Anda yakin ingin menghapus kewajiban "${obligationToDelete?.title}"?`}
        isLoading={deleteObligationMutation.isPending}
      />
    </div>
  );
}
