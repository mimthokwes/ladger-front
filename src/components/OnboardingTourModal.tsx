// src/components/OnboardingTourModal.tsx
import { useState } from "react";
import {
  Sparkles,
  LayoutDashboard,
  Wallet,
  TrendingUp,
  FileText,
  HeartPulse,
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";
import Modal from "./Modal";

interface TourStep {
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  badgeColor: string;
  icon: LucideIcon;
  highlights: string[];
}

const TOUR_STEPS: TourStep[] = [
  {
    title: "Selamat Datang di Ladger",
    subtitle: "Personal Wealth, Encrypted Vault & Life Health Assistant",
    badge: "All-In-One Ecosystem",
    badgeColor: "bg-[#e8a33d]/15 text-[#e8a33d]",
    icon: Sparkles,
    description:
      "Ladger adalah asisten digital pribadi dengan estetika Dark Luxury yang dirancang untuk membantu Anda memantau seluruh aspek hidup penting: aset finansial, portofolio investasi, arsip dokumen rahasia, hingga metrik kesehatan fisik.",
    highlights: [
      "Pelacak Kekayaan Bersih (Net Worth) Real-time",
      "Koneksi Live Market Yahoo Finance (Saham & Kripto)",
      "Vault Dokumen dengan Enkripsi AES-256-GCM",
      "Tracker Kesehatan Fisik & Kalkulator BMI Otomatis",
    ],
  },
  {
    title: "1. Dashboard & Net Worth Tracker",
    subtitle: "Pusat Kendali Seluruh Portofolio & Kehidupan Anda",
    badge: "Navigasi Cepat",
    badgeColor: "bg-[#5fae9d]/15 text-[#5fae9d]",
    icon: LayoutDashboard,
    description:
      "Di halaman Dashboard, Anda dapat melihat total nilai kekayaan bersih, proporsi alokasi aset, tren pertumbuhan historis, skor kesehatan BMI, serta riwayat transaksi terbaru dalam satu layar.",
    highlights: [
      "Statistik 4 metrik utama: Total Aset, Liabilitas, Net Worth, Skor BMI",
      "Grafik Donut Alokasi Portofolio yang interaktif",
      "Timeline aktivitas transaksi, upload berkas, dan log timbangan",
    ],
  },
  {
    title: "2. Wealth & Distribusi Aset",
    subtitle: "Kelola Saldo Kas, Rekening Bank, Properti & Utang",
    badge: "Manajemen Aset",
    badgeColor: "bg-[#e8a33d]/15 text-[#e8a33d]",
    icon: Wallet,
    description:
      "Atur kategori keuangan sesuai kebutuhan Anda. Anda dapat mengubah nominal saldo kapan saja dengan fitur Update Cepat, serta mencatat snapshot kekayaan bulanan untuk arsip jangka panjang.",
    highlights: [
      "Kategori kustom (Kas, Tabungan, Properti, Deposito, Utang)",
      "Update saldo instan dengan modal Quick Edit",
      "Arsip riwayat snapshot kekayaan bulanan & arus kas",
    ],
  },
  {
    title: "3. Portofolio Investasi & Live Market",
    subtitle: "Pantau Saham IHSG, Wall Street & Kripto Secara Real-Time",
    badge: "Yahoo Finance API",
    badgeColor: "bg-[#60a5fa]/15 text-[#60a5fa]",
    icon: TrendingUp,
    description:
      "Catat posisi instrumen investasi Anda. Ladger terhubung langsung dengan pasar live untuk memperbarui harga terkini dan menghitung keuntungan/kerugian (Profit/Loss) secara otomatis.",
    highlights: [
      "Pencarian instrumen saham & crypto dengan autocomplete",
      "Perhitungan otomatis Average Buy Price, Total Nilai & 24H Change",
      "Pencatatan riwayat transaksi Beli/Jual lengkap dengan fee",
    ],
  },
  {
    title: "4. Vault Dokumen Terenkripsi",
    subtitle: "Simpan Berkas Berharga dengan Keamanan Militer AES-256-GCM",
    badge: "Encrypted At-Rest",
    badgeColor: "bg-[#22c55e]/15 text-[#22c55e]",
    icon: FileText,
    description:
      "Simpan dokumen penting seperti KTP, Polis Asuransi, Sertifikat Tanah, dan Bukti Pajak. Seluruh berkas otomatis dienkripsi sebelum disimpan ke disk fisik server sehingga tidak dapat dibuka oleh pihak luar.",
    highlights: [
      "Enkripsi otomatis AES-256-GCM di sisi server",
      "Kategori filter berkas yang terorganisir",
      "Bagikan ringkasan instan langsung ke WhatsApp & Email",
    ],
  },
  {
    title: "5. Health Tracker & Life Metrics",
    subtitle: "Kalkulator BMI, Target Berat Badan & Rutinitas Sehat",
    badge: "Personal Health",
    badgeColor: "bg-[#ef4444]/15 text-[#ef4444]",
    icon: HeartPulse,
    description:
      "Pantau kesehatan fisik Anda dengan kalkulasi Indeks Massa Tubuh (BMI), deteksi batas berat ideal, hitung mundur hari ulang tahun, serta checklist kebiasaan sehat harian/mingguan.",
    highlights: [
      "Evaluasi klinis BMI otomatis (Kurus, Ideal/Normal, Berlebih, Obesitas)",
      "Rekomendasi rentang berat badan ideal dalam kilogram",
      "Checklist rutinitas sehat (minum obat, olahraga, pemeriksaan)",
    ],
  },
  {
    title: "6. Privasi & Keamanan Maksimal",
    subtitle: "Mode Privasi & Sesi Aman Tanpa Pelacak Eksternal",
    badge: "Privacy First",
    badgeColor: "bg-[#e8a33d]/15 text-[#e8a33d]",
    icon: ShieldCheck,
    description:
      "Gunakan tombol Mode Privasi di header untuk menyembunyikan seluruh nominal uang menjadi (Rp ****) saat Anda membuka aplikasi di tempat umum atau transportasi publik.",
    highlights: [
      "Tombol Privacy Mode untuk menyembunyikan nominal uang",
      "Sesi terotentikasi aman menggunakan HTTP-Only Cookie",
      "Lenis Smooth Scrolling untuk pengalaman navigasi yang sangat mulus",
    ],
  },
];

interface OnboardingTourModalProps {
  open: boolean;
  onClose: () => void;
}

export default function OnboardingTourModal({ open, onClose }: OnboardingTourModalProps) {
  const [currentStep, setCurrentStep] = useState(0);

  if (!open) return null;

  const step = TOUR_STEPS[currentStep];
  const StepIcon = step.icon;
  const isFirst = currentStep === 0;
  const isLast = currentStep === TOUR_STEPS.length - 1;

  const handleNext = () => {
    if (isLast) {
      onClose();
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (!isFirst) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Panduan Pengenalan Ladger"
      width="max-w-xl"
      footer={
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-1.5">
            {TOUR_STEPS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentStep(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === currentStep
                    ? "w-6 bg-sky-400"
                    : "w-2 bg-white/20 hover:bg-white/40"
                }`}
                title={`Ke langkah ${idx + 1}`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={handlePrev}
                className="liquid-glass-btn-secondary flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-slate-300 cursor-pointer"
              >
                <ChevronLeft size={13} /> Sebelumnya
              </button>
            )}

            {!isLast && (
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 text-xs text-slate-400 font-medium transition-colors hover:text-white cursor-pointer"
              >
                Lewati
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="liquid-glass-btn-primary flex items-center gap-1.5 px-4 py-1.5 text-xs font-black text-white shadow-md cursor-pointer"
            >
              {isLast ? "Mulai Gunakan Ladger" : "Lanjut"}
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        {/* Step Header Banner */}
        <div className="flex items-start gap-3.5 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-4 shadow-sm">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/15 text-sky-400 shadow-md">
            <StepIcon size={24} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span
                className={`rounded-full px-2.5 py-0.5 text-[9px] font-black tracking-wide border ${step.badgeColor}`}
              >
                {step.badge}
              </span>
              <span className="text-[10.5px] text-slate-400 font-medium">
                Langkah {currentStep + 1} dari {TOUR_STEPS.length}
              </span>
            </div>
            <h3 className="text-sm font-bold text-[var(--text-h)]">{step.title}</h3>
            <p className="text-[11px] text-slate-400 font-medium">{step.subtitle}</p>
          </div>
        </div>

        {/* Step Description */}
        <p className="text-slate-300 leading-relaxed text-xs sm:text-[13px] font-medium">
          {step.description}
        </p>

        {/* Feature Highlights Box */}
        <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-4 space-y-2.5 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
            Fitur Utama
          </p>
          <div className="grid grid-cols-1 gap-2">
            {step.highlights.map((h, i) => (
              <div key={i} className="flex items-center gap-2.5">
                <CheckCircle2 size={14} className="text-emerald-400 flex-shrink-0" />
                <span className="text-slate-200 font-medium">{h}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
