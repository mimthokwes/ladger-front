import { useState, useEffect, useMemo } from "react";
import { Wallet } from "lucide-react";
import { NavLink } from "react-router-dom";

import PageHeader from "@/components/PageHeader";
import OnboardingTourModal from "@/components/OnboardingTourModal";
import {
  useWealthCategoriesQuery,
  useWealthSnapshotsQuery,
} from "@features/wealth/hooks/useWealthQueries";
import { useDocumentsQuery } from "@features/documents/hooks/useDocumentsQueries";
import { useInstrumentsQuery } from "@features/investment/hooks/useInvestmentQueries";
import { useHealthProfileQuery } from "@features/health/hooks/useHealthQueries";
import { useMeQuery } from "@features/dashboard/hooks/useUser";

import DashboardStatRow from "@features/dashboard/components/DashboardStatRow";
import PortfolioAllocationChart from "@features/dashboard/components/PortfolioAllocationChart";
import RecentActivityTimeline from "@features/dashboard/components/RecentActivityTimeline";
import NetWorthTrendChart, {
  type TrendPoint,
} from "@features/dashboard/components/NetWorthTrendChart";
import DashboardAlertCards from "@features/dashboard/components/DashboardAlertCards";
import { formatDate } from "@utils/format";

export default function DashboardPages() {
  const { data: userData } = useMeQuery();
  const { data: categories = [] } = useWealthCategoriesQuery();
  const { data: snapshots = [] } = useWealthSnapshotsQuery();
  const { data: docsData } = useDocumentsQuery();
  const { data: instruments = [] } = useInstrumentsQuery();
  const { data: healthProfile } = useHealthProfileQuery();

  const [showTour, setShowTour] = useState(false);

  useEffect(() => {
    if (!userData?.user) return;
    const tourKey = `ladger_tour_seen_${userData.user.id}`;
    const hasSeen = localStorage.getItem(tourKey);
    const justRegistered = sessionStorage.getItem("ladger_just_registered");

    if (!hasSeen || justRegistered) {
      setShowTour(true);
      sessionStorage.removeItem("ladger_just_registered");
    }
  }, [userData?.user]);

  const handleCloseTour = () => {
    setShowTour(false);
    if (userData?.user) {
      localStorage.setItem(`ladger_tour_seen_${userData.user.id}`, "true");
    }
  };

  const documents = docsData?.items || [];

  // Real Wealth calculations
  const { totalAssets, totalLiabilities, netWorth, liquidCash } = useMemo(() => {
    const assets = categories.filter((c) => c.type !== "liability");
    const liabilities = categories.filter((c) => c.type === "liability");
    const aSum = assets.reduce((s, c) => s + Number(c.currentAmount), 0);
    const lSum = liabilities.reduce((s, c) => s + Number(c.currentAmount), 0);
    const lCash = categories
      .filter((c) => c.type === "cash")
      .reduce((s, c) => s + Number(c.currentAmount), 0);
    return {
      totalAssets: aSum,
      totalLiabilities: lSum,
      netWorth: aSum - lSum,
      liquidCash: lCash,
    };
  }, [categories]);

  // Real Allocation Donut Chart Data
  const allocationData = useMemo(() => {
    if (totalAssets === 0) return [];

    const grouped: Record<string, number> = {};
    for (const c of categories) {
      if (c.type === "liability") continue;
      const typeKey =
        c.type === "cash"
          ? "Kas & Rekening"
          : c.type === "investment"
          ? "Investasi & Saham"
          : c.type === "property"
          ? "Properti & Real Estate"
          : c.type === "receivable"
          ? "Piutang"
          : "Aset Lainnya";
      grouped[typeKey] = (grouped[typeKey] || 0) + Number(c.currentAmount);
    }

    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [categories, totalAssets]);

  // Real Net Worth Trend Data from Snapshots
  const netWorthTrendData: TrendPoint[] = useMemo(() => {
    if (!snapshots || snapshots.length === 0) {
      return [];
    }

    const sorted = [...snapshots].sort((a, b) => a.period.localeCompare(b.period)).slice(-6);

    return sorted.map((snap) => ({
      month: formatDate(snap.period),
      value: Number(snap.netWorth),
    }));
  }, [snapshots]);

  const userName = userData?.user.name
    ? `Selamat datang, ${userData.user.name}`
    : "Ringkasan data keuangan & portofolio Anda";

  return (
    <div className="min-h-full space-y-4 sm:space-y-6 bg-transparent p-3.5 sm:p-6 lg:p-8 text-[var(--text)]">
      {/* Page Header */}
      <PageHeader
        title="Dashboard"
        subtitle={userName}
        action={
          <NavLink
            to="/wealth"
            className="liquid-glass-btn-secondary flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold text-[var(--text-h)] shadow-sm"
          >
            <Wallet size={13} className="text-[var(--accent)]" />
            Kelola Wealth
          </NavLink>
        }
      />

      {/* Real Stat Row */}
      <DashboardStatRow
        netWorth={netWorth}
        totalAssets={totalAssets}
        liquidCash={liquidCash}
        totalLiabilities={totalLiabilities}
        categories={categories}
        documentsCount={documents.length}
        instrumentsCount={instruments.length}
        healthProfile={healthProfile}
      />

      {/* Main 3-Column Dashboard Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Column 1: Real Portfolio Allocation Donut */}
        <PortfolioAllocationChart
          data={allocationData}
          totalValue={totalAssets}
        />

        {/* Column 2: Real Recent Activity Timeline */}
        <RecentActivityTimeline />

        {/* Column 3: Real Net Worth Trend Chart & Quick Cards */}
        <div className="flex flex-col gap-6">
          <NetWorthTrendChart data={netWorthTrendData} />
          <DashboardAlertCards />
        </div>
      </div>

      {/* Interactive Onboarding Tour Modal */}
      <OnboardingTourModal open={showTour} onClose={handleCloseTour} />
    </div>
  );
}
