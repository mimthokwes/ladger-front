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
        className="flex flex-col gap-1 rounded-xl border border-[#2b2119] bg-[#1c1710] p-3 text-xs transition-all hover:border-[#e8a33d]"
      >
        <div className="flex items-center gap-1.5 text-[#5fae9d]">
          <Wallet size={13} />
          <span className="font-semibold text-[#f0c896]">Kas & Bank</span>
        </div>
        <span className="text-[10px] text-[#a89a8a]">
          {cashCategories.length} Rekening terdata
        </span>
      </NavLink>

      <NavLink
        to="/documents"
        className="flex flex-col gap-1 rounded-xl border border-[#2b2119] bg-[#1c1710] p-3 text-xs transition-all hover:border-[#e8a33d]"
      >
        <div className="flex items-center gap-1.5 text-[#60a5fa]">
          <FileText size={13} />
          <span className="font-semibold text-[#f0c896]">Dokumen</span>
        </div>
        <span className="text-[10px] text-[#a89a8a]">
          {documents.length} File tersimpan
        </span>
      </NavLink>

      <NavLink
        to="/investment"
        className="flex flex-col gap-1 rounded-xl border border-[#2b2119] bg-[#1c1710] p-3 text-xs transition-all hover:border-[#e8a33d]"
      >
        <div className="flex items-center gap-1.5 text-[#e8a33d]">
          <TrendingUp size={13} />
          <span className="font-semibold text-[#f0c896]">Investasi</span>
        </div>
        <span className="text-[10px] text-[#a89a8a]">
          {instruments.length} Posisi aktif
        </span>
      </NavLink>

      <NavLink
        to="/health"
        className="flex flex-col gap-1 rounded-xl border border-[#2b2119] bg-[#1c1710] p-3 text-xs transition-all hover:border-[#e8a33d]"
      >
        <div className="flex items-center gap-1.5 text-[#ef4444]">
          <HeartPulse size={13} />
          <span className="font-semibold text-[#f0c896]">Kesehatan</span>
        </div>
        <span className="text-[10px] text-[#a89a8a]">
          {bmiLabel} • {weightText}
        </span>
      </NavLink>
    </div>
  );
}

