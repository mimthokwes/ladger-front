// src/features/dashboard/components/DashboardAlertCards.tsx
import { Wallet, FileText, TrendingUp, HeartPulse } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useDocumentsQuery } from "@features/documents/hooks/useDocumentsQueries";
import { useInstrumentsQuery } from "@features/investment/hooks/useInvestmentQueries";
import { useWealthCategoriesQuery } from "@features/wealth/hooks/useWealthQueries";
import { useHealthProfileQuery } from "@features/health/hooks/useHealthQueries";

export default function DashboardAlertCards() {
  const { data: docsData } = useDocumentsQuery();
  const { data: instruments = [] } = useInstrumentsQuery();
  const { data: categories = [] } = useWealthCategoriesQuery();
  const { data: healthProfile } = useHealthProfileQuery();

  const documents = docsData?.items || [];
  const cashCategories = categories.filter((c) => c.type === "cash");

  const bmiLabel = healthProfile?.bmiEvaluation?.label || "Status Sehat";
  const weightText = healthProfile ? `${healthProfile.weightKg} kg` : "Kelola profil";

  return (
    <div className="grid grid-cols-2 gap-3">
      <NavLink
        to="/wealth"
        className="flex flex-col gap-1.5 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3.5 text-xs transition-all hover:bg-[var(--glass-bg-hover)] hover:border-sky-400/50 shadow-sm"
      >
        <div className="flex items-center gap-2 text-sky-400">
          <Wallet size={15} />
          <span className="font-bold text-[var(--text-h)]">Kas & Bank</span>
        </div>
        <span className="text-[10.5px] text-slate-400 font-medium">
          {cashCategories.length} Rekening terdata
        </span>
      </NavLink>

      <NavLink
        to="/documents"
        className="flex flex-col gap-1.5 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3.5 text-xs transition-all hover:bg-[var(--glass-bg-hover)] hover:border-indigo-400/50 shadow-sm"
      >
        <div className="flex items-center gap-2 text-indigo-400">
          <FileText size={15} />
          <span className="font-bold text-[var(--text-h)]">Dokumen</span>
        </div>
        <span className="text-[10.5px] text-slate-400 font-medium">
          {documents.length} File tersimpan
        </span>
      </NavLink>

      <NavLink
        to="/investment"
        className="flex flex-col gap-1.5 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3.5 text-xs transition-all hover:bg-[var(--glass-bg-hover)] hover:border-teal-400/50 shadow-sm"
      >
        <div className="flex items-center gap-2 text-teal-400">
          <TrendingUp size={15} />
          <span className="font-bold text-[var(--text-h)]">Investasi</span>
        </div>
        <span className="text-[10.5px] text-slate-400 font-medium">
          {instruments.length} Posisi aktif
        </span>
      </NavLink>

      <NavLink
        to="/health"
        className="flex flex-col gap-1.5 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3.5 text-xs transition-all hover:bg-[var(--glass-bg-hover)] hover:border-rose-400/50 shadow-sm"
      >
        <div className="flex items-center gap-2 text-rose-400">
          <HeartPulse size={15} />
          <span className="font-bold text-[var(--text-h)]">Kesehatan</span>
        </div>
        <span className="text-[10.5px] text-slate-400 font-medium">
          {bmiLabel} • {weightText}
        </span>
      </NavLink>
    </div>
  );
}

