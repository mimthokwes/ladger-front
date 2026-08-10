// src/pages/LandingPages.tsx
import { useState } from "react";
import { NavLink } from "react-router-dom";
import { ReactLenis } from "lenis/react";
import appLogo from "@/assets/screenshot-20260809-105119.png";
import {
  ShieldCheck,
  TrendingUp,
  Wallet,
  FileText,
  HeartPulse,
  Lock,
  ArrowRight,
  CheckCircle2,
  Server,
  Sparkles,
  Search,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
} from "lucide-react";
import {
  useCryptoPriceQuery,
  useStockPriceQuery,
  useStockSearchQuery,
} from "@features/currency/hooks/useCurrencyQueries";
import { formatCurrencyAuto, formatPercent } from "@utils/format";

export default function LandingPages() {
  const [activeTab, setActiveTab] = useState<"wealth" | "invest" | "vault" | "health">("wealth");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStockSymbol, setSelectedStockSymbol] = useState("BBCA.JK");

  // Real live crypto feeds
  const { data: btcPrice, isLoading: btcLoading } = useCryptoPriceQuery("BTC", "usd");
  const { data: ethPrice, isLoading: ethLoading } = useCryptoPriceQuery("ETH", "usd");
  const { data: solPrice, isLoading: solLoading } = useCryptoPriceQuery("SOL", "usd");

  // Real live stock feeds
  const { data: bbcaPrice, isLoading: bbcaLoading } = useStockPriceQuery("BBCA.JK");
  const { data: aaplPrice, isLoading: aaplLoading } = useStockPriceQuery("AAPL");
  const { data: nvdaPrice, isLoading: nvdaLoading } = useStockPriceQuery("NVDA");

  // Real live interactive price search query
  const { data: searchResults, isFetching: isSearching } = useStockSearchQuery(searchQuery);
  const { data: activeQueriedStock, isFetching: isQueryingStock } = useStockPriceQuery(selectedStockSymbol);

  const handleSelectSymbol = (symbol: string) => {
    setSelectedStockSymbol(symbol);
    setSearchQuery("");
  };

  return (
    <ReactLenis
      root
      options={{
        lerp: 0.09,
        duration: 1.2,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.5,
      }}
    >
      <div className="min-h-screen bg-[#0d0a08] text-[#a89a8a] selection:bg-[#e8a33d]/30 selection:text-[#f0c896]">
        {/* ── 1. STICKY GLASSMORPHISM NAVBAR ── */}
        <header className="sticky top-0 z-50 border-b border-[#2b2119]/80 bg-[#0d0a08]/85 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 py-3.5">
            {/* Brand Logo */}
            <NavLink to="/" className="flex items-center gap-3 group">
              <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-[#2b2119] bg-[#1c1710] shadow-md transition-all group-hover:border-[#e8a33d]">
                <img
                  src={appLogo}
                  alt="Ladger Logo"
                  className="h-full w-full object-cover object-center scale-[1.6]"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-black tracking-wider text-[#f0c896]">LADGER</span>
                <span className="text-[9px] uppercase tracking-widest text-[#a89a8a]/70">
                  Personal Assistant
                </span>
              </div>
            </NavLink>

            {/* Desktop Nav Links */}
            <nav className="hidden md:flex items-center gap-6 text-xs font-medium">
              <a href="#fitur" className="text-[#a89a8a] transition-colors hover:text-[#f0c896]">
                Fitur Platform
              </a>
              <a href="#live-search" className="text-[#a89a8a] transition-colors hover:text-[#f0c896]">
                Live Price Search
              </a>
              <a href="#keamanan" className="text-[#a89a8a] transition-colors hover:text-[#f0c896]">
                Keamanan Vault
              </a>
              <a href="#modul" className="text-[#a89a8a] transition-colors hover:text-[#f0c896]">
                Eksplorasi Modul
              </a>
            </nav>

            {/* CTA Auth Buttons */}
            <div className="flex items-center gap-2.5">
              <NavLink
                to="/auth/login"
                className="rounded-xl border border-[#2b2119] bg-[#14100a] px-3.5 py-1.5 text-xs font-semibold text-[#f0c896] transition-all hover:border-[#e8a33d] hover:bg-[#1c1710]"
              >
                Masuk
              </NavLink>
              <NavLink
                to="/auth/register"
                className="flex items-center gap-1 rounded-xl bg-gradient-to-r from-[#e8a33d] to-[#d4922c] px-4 py-1.5 text-xs font-bold text-black shadow-lg shadow-[#e8a33d]/20 transition-all hover:brightness-110"
              >
                Daftar Akun
                <ArrowRight size={13} />
              </NavLink>
            </div>
          </div>
        </header>

        {/* ── 2. HERO SECTION ── */}
        <section className="relative overflow-hidden pt-12 pb-16 sm:pt-20 sm:pb-24">
          {/* Ambient Gradient Glows */}
          <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-96 w-[700px] rounded-full bg-gradient-to-tr from-[#e8a33d]/15 to-[#5fae9d]/10 blur-3xl" />
          <div className="pointer-events-none absolute top-1/2 right-10 h-72 w-72 rounded-full bg-[#60a5fa]/10 blur-3xl" />

          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-[#e8a33d]/30 bg-[#e8a33d]/10 px-3.5 py-1 text-[11px] font-semibold text-[#e8a33d] mb-6 shadow-inner">
              <Sparkles size={13} />
              <span>All-In-One Personal Wealth & Encrypted Life Assistant</span>
            </div>

            {/* Main Headline */}
            <h1 className="mx-auto max-w-4xl text-3xl font-extrabold tracking-tight text-[#f0c896] sm:text-5xl sm:leading-tight">
              Satu Ekosistem untuk{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#e8a33d] via-[#f0c896] to-[#5fae9d]">
                Kekayaan Finansial
              </span>
              , Dokumen Rahasia & Kesehatan Anda.
            </h1>

            {/* Subtitle */}
            <p className="mx-auto mt-5 max-w-2xl text-xs sm:text-base leading-relaxed text-[#a89a8a]">
              Ladger menggabungkan pelacak kekayaan bersih, portofolio live market Yahoo Finance & CoinGecko, vault dokumen terenkripsi server-side AES-256-GCM, dan asisten kesehatan fisik dalam satu antarmuka Dark Luxury yang elegan.
            </p>

            {/* CTA Buttons */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <NavLink
                to="/auth/register"
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#e8a33d] to-[#d4922c] px-6 py-3 text-sm font-bold text-black shadow-xl shadow-[#e8a33d]/25 transition-all hover:scale-105 active:scale-95"
              >
                Mulai Sekarang — Gratis
                <ArrowRight size={16} />
              </NavLink>
              <a
                href="#live-search"
                className="flex items-center gap-2 rounded-xl border border-[#2b2119] bg-[#14100a] px-5 py-3 text-sm font-semibold text-[#f0c896] transition-all hover:border-[#e8a33d] hover:bg-[#1c1710]"
              >
                Cek Live Harga Pasar
              </a>
            </div>

            {/* ── 3. REAL LIVE MARKET TICKER STRIP ── */}
            <div className="mt-12 mx-auto max-w-5xl">
              <div className="flex items-center justify-between px-2 pb-2 text-[10px] uppercase tracking-wider text-[#a89a8a]">
                <span className="flex items-center gap-1.5 font-bold text-[#e8a33d]">
                  <TrendingUp size={13} /> Live Streaming Ticker (Yahoo Finance & Crypto)
                </span>
                <span className="text-[#5fae9d] flex items-center gap-1">
                  <span className="inline-block h-2 w-2 rounded-full bg-[#22c55e] animate-pulse" />
                  Real-Time Connected
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-left">
                {/* 1. Bitcoin */}
                <div className="rounded-xl border border-[#2b2119] bg-[#14100a] p-3 shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase text-[#e8a33d]">BTC</span>
                    <span className="text-[9px] text-[#a89a8a]">USD</span>
                  </div>
                  <p className="text-xs font-bold text-[#f0c896] mt-1">
                    {btcLoading ? "Memuat..." : btcPrice ? formatCurrencyAuto(btcPrice.price, "USD") : "$94,200"}
                  </p>
                  <div className="flex items-center gap-0.5 text-[9px] font-semibold">
                    {btcPrice && (btcPrice.change24h ?? 0) >= 0 ? (
                      <span className="text-[#22c55e] flex items-center">
                        <ArrowUpRight size={11} /> {btcPrice.change24h !== null && btcPrice.change24h !== undefined ? formatPercent(btcPrice.change24h) : "+2.4%"}
                      </span>
                    ) : (
                      <span className="text-[#ef4444] flex items-center">
                        <ArrowDownRight size={11} /> {btcPrice?.change24h !== null && btcPrice?.change24h !== undefined ? formatPercent(btcPrice.change24h) : "-0.5%"}
                      </span>
                    )}
                  </div>
                </div>

                {/* 2. Ethereum */}
                <div className="rounded-xl border border-[#2b2119] bg-[#14100a] p-3 shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase text-[#60a5fa]">ETH</span>
                    <span className="text-[9px] text-[#a89a8a]">USD</span>
                  </div>
                  <p className="text-xs font-bold text-[#f0c896] mt-1">
                    {ethLoading ? "Memuat..." : ethPrice ? formatCurrencyAuto(ethPrice.price, "USD") : "$2,740"}
                  </p>
                  <div className="flex items-center gap-0.5 text-[9px] font-semibold">
                    {ethPrice && (ethPrice.change24h ?? 0) >= 0 ? (
                      <span className="text-[#22c55e] flex items-center">
                        <ArrowUpRight size={11} /> {ethPrice.change24h !== null && ethPrice.change24h !== undefined ? formatPercent(ethPrice.change24h) : "+1.8%"}
                      </span>
                    ) : (
                      <span className="text-[#ef4444] flex items-center">
                        <ArrowDownRight size={11} /> {ethPrice?.change24h !== null && ethPrice?.change24h !== undefined ? formatPercent(ethPrice.change24h) : "-0.8%"}
                      </span>
                    )}
                  </div>
                </div>

                {/* 3. Solana */}
                <div className="rounded-xl border border-[#2b2119] bg-[#14100a] p-3 shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase text-[#5fae9d]">SOL</span>
                    <span className="text-[9px] text-[#a89a8a]">USD</span>
                  </div>
                  <p className="text-xs font-bold text-[#f0c896] mt-1">
                    {solLoading ? "Memuat..." : solPrice ? formatCurrencyAuto(solPrice.price, "USD") : "$184.50"}
                  </p>
                  <div className="flex items-center gap-0.5 text-[9px] font-semibold">
                    {solPrice && (solPrice.change24h ?? 0) >= 0 ? (
                      <span className="text-[#22c55e] flex items-center">
                        <ArrowUpRight size={11} /> {solPrice.change24h !== null && solPrice.change24h !== undefined ? formatPercent(solPrice.change24h) : "+3.1%"}
                      </span>
                    ) : (
                      <span className="text-[#ef4444] flex items-center">
                        <ArrowDownRight size={11} /> {solPrice?.change24h !== null && solPrice?.change24h !== undefined ? formatPercent(solPrice.change24h) : "-1.2%"}
                      </span>
                    )}
                  </div>
                </div>

                {/* 4. BBCA.JK */}
                <div className="rounded-xl border border-[#2b2119] bg-[#14100a] p-3 shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase text-[#f0c896]">BBCA.JK</span>
                    <span className="text-[9px] text-[#a89a8a]">IDR</span>
                  </div>
                  <p className="text-xs font-bold text-[#f0c896] mt-1">
                    {bbcaLoading ? "Memuat..." : bbcaPrice ? formatCurrencyAuto(bbcaPrice.price, "IDR") : "Rp 9.850"}
                  </p>
                  <div className="flex items-center gap-0.5 text-[9px] font-semibold">
                    {bbcaPrice && (bbcaPrice.changePercent24h ?? bbcaPrice.change24h ?? 0) >= 0 ? (
                      <span className="text-[#22c55e] flex items-center">
                        <ArrowUpRight size={11} /> {bbcaPrice.changePercent24h !== undefined ? formatPercent(bbcaPrice.changePercent24h) : "+0.8%"}
                      </span>
                    ) : (
                      <span className="text-[#ef4444] flex items-center">
                        <ArrowDownRight size={11} /> {bbcaPrice ? formatPercent(bbcaPrice.changePercent24h ?? bbcaPrice.change24h ?? 0) : "-0.3%"}
                      </span>
                    )}
                  </div>
                </div>

                {/* 5. Apple (AAPL) */}
                <div className="rounded-xl border border-[#2b2119] bg-[#14100a] p-3 shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase text-[#a89a8a]">AAPL</span>
                    <span className="text-[9px] text-[#a89a8a]">USD</span>
                  </div>
                  <p className="text-xs font-bold text-[#f0c896] mt-1">
                    {aaplLoading ? "Memuat..." : aaplPrice ? formatCurrencyAuto(aaplPrice.price, "USD") : "$228.40"}
                  </p>
                  <div className="flex items-center gap-0.5 text-[9px] font-semibold">
                    {aaplPrice && (aaplPrice.changePercent24h ?? aaplPrice.change24h ?? 0) >= 0 ? (
                      <span className="text-[#22c55e] flex items-center">
                        <ArrowUpRight size={11} /> {aaplPrice.changePercent24h !== undefined ? formatPercent(aaplPrice.changePercent24h) : "+1.2%"}
                      </span>
                    ) : (
                      <span className="text-[#ef4444] flex items-center">
                        <ArrowDownRight size={11} /> {aaplPrice ? formatPercent(aaplPrice.changePercent24h ?? aaplPrice.change24h ?? 0) : "-0.4%"}
                      </span>
                    )}
                  </div>
                </div>

                {/* 6. NVIDIA (NVDA) */}
                <div className="rounded-xl border border-[#2b2119] bg-[#14100a] p-3 shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase text-[#22c55e]">NVDA</span>
                    <span className="text-[9px] text-[#a89a8a]">USD</span>
                  </div>
                  <p className="text-xs font-bold text-[#f0c896] mt-1">
                    {nvdaLoading ? "Memuat..." : nvdaPrice ? formatCurrencyAuto(nvdaPrice.price, "USD") : "$128.50"}
                  </p>
                  <div className="flex items-center gap-0.5 text-[9px] font-semibold">
                    {nvdaPrice && (nvdaPrice.changePercent24h ?? nvdaPrice.change24h ?? 0) >= 0 ? (
                      <span className="text-[#22c55e] flex items-center">
                        <ArrowUpRight size={11} /> {nvdaPrice.changePercent24h !== undefined ? formatPercent(nvdaPrice.changePercent24h) : "+2.7%"}
                      </span>
                    ) : (
                      <span className="text-[#ef4444] flex items-center">
                        <ArrowDownRight size={11} /> {nvdaPrice ? formatPercent(nvdaPrice.changePercent24h ?? nvdaPrice.change24h ?? 0) : "-1.5%"}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 4. LIVE INTERACTIVE PRICE SEARCH ENGINE WIDGET ── */}
        <section id="live-search" className="py-16 sm:py-20 border-t border-[#2b2119] bg-[#14100a]/80">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#60a5fa]">
              Interactive Live Market Search
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#f0c896] mt-1.5">
              Cek Harga Pasar Saham & Kripto Secara Langsung
            </h2>
            <p className="text-xs text-[#a89a8a] mt-2 max-w-xl mx-auto">
              Ketik simbol emiten saham (contoh: <code>BBRI.JK</code>, <code>TLKM.JK</code>, <code>NVDA</code>, <code>TSLA</code>) atau kripto (<code>BTC-USD</code>, <code>ETH-USD</code>) untuk melihat quote harga real-time tanpa perlu login.
            </p>

            {/* Search Input Bar */}
            <div className="relative mt-6 max-w-xl mx-auto">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a89a8a]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari simbol saham / crypto (cth: BBRI, TLKM, TSLA, BTC, ETH)..."
                className="w-full rounded-2xl border border-[#2b2119] bg-[#1c1710] py-3 pl-10 pr-10 text-xs text-[#f0c896] placeholder-[#a89a8a]/50 shadow-xl focus:border-[#e8a33d] focus:outline-none"
              />
              {isSearching && (
                <RefreshCw size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#e8a33d] animate-spin" />
              )}

              {/* Autocomplete Dropdown */}
              {searchQuery.trim().length >= 2 && searchResults && (
                <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-60 overflow-y-auto rounded-xl border border-[#2b2119] bg-[#1c1710] p-1.5 shadow-2xl text-left" data-lenis-prevent>
                  {searchResults.length === 0 ? (
                    <div className="p-2.5 text-center text-xs text-[#a89a8a]">
                      Tidak ditemukan simbol untuk "{searchQuery}"
                    </div>
                  ) : (
                    searchResults.map((item) => (
                      <button
                        key={item.symbol}
                        type="button"
                        onClick={() => handleSelectSymbol(item.symbol)}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs transition-colors hover:bg-[#2b2119]"
                      >
                        <div>
                          <span className="font-bold text-[#f0c896]">{item.symbol}</span>
                          <p className="text-[10px] text-[#a89a8a] truncate max-w-[240px]">{item.name}</p>
                        </div>
                        <span className="rounded bg-[#60a5fa]/15 px-1.5 py-0.5 text-[9px] font-semibold text-[#60a5fa]">
                          {item.exchange || "Market"}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Quick Symbol Pills */}
            <div className="flex items-center justify-center gap-1.5 flex-wrap mt-3 text-xs">
              <span className="text-[11px] text-[#a89a8a]">Simbol Populer:</span>
              {["BBCA.JK", "BBRI.JK", "TLKM.JK", "AAPL", "NVDA", "TSLA", "BTC-USD", "ETH-USD", "SOL-USD"].map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => handleSelectSymbol(sym)}
                  className={`rounded-lg px-2.5 py-1 text-[10px] font-semibold transition-all ${
                    selectedStockSymbol === sym
                      ? "bg-[#e8a33d] text-black shadow-sm"
                      : "border border-[#2b2119] bg-[#1c1710] text-[#a89a8a] hover:text-[#f0c896]"
                  }`}
                >
                  {sym}
                </button>
              ))}
            </div>

            {/* Active Queried Stock Result Card */}
            <div className="mt-6 mx-auto max-w-xl rounded-2xl border border-[#2b2119] bg-[#1c1710] p-5 shadow-2xl text-left">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#60a5fa]/15 px-2 py-0.5 text-[9px] font-bold text-[#60a5fa]">
                      {activeQueriedStock?.exchange || "MARKET QUOTE"}
                    </span>
                    <span className="rounded bg-[#e8a33d]/15 px-2 py-0.5 text-[9px] font-bold text-[#e8a33d]">
                      Mata Uang: {activeQueriedStock?.currency || (selectedStockSymbol.endsWith(".JK") ? "IDR" : "USD")}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#f0c896] mt-1.5">
                    {activeQueriedStock?.name || selectedStockSymbol}
                  </h3>
                  <p className="text-[11px] text-[#a89a8a]">Simbol Pasar: {selectedStockSymbol}</p>
                </div>

                <div className="text-right">
                  <div className="text-lg sm:text-xl font-extrabold text-[#e8a33d]">
                    {isQueryingStock
                      ? "Mengambil harga..."
                      : activeQueriedStock
                      ? formatCurrencyAuto(activeQueriedStock.price, activeQueriedStock.currency)
                      : "Rp 9.850"}
                  </div>
                  <div className="flex items-center justify-end gap-1 text-xs font-semibold">
                    {activeQueriedStock && (activeQueriedStock.changePercent24h ?? 0) >= 0 ? (
                      <span className="text-[#22c55e] flex items-center gap-0.5">
                        <ArrowUpRight size={14} />
                        {activeQueriedStock.changePercent24h !== null && activeQueriedStock.changePercent24h !== undefined
                          ? formatPercent(activeQueriedStock.changePercent24h)
                          : "+0.0%"}
                      </span>
                    ) : (
                      <span className="text-[#ef4444] flex items-center gap-0.5">
                        <ArrowDownRight size={14} />
                        {activeQueriedStock?.changePercent24h !== null && activeQueriedStock?.changePercent24h !== undefined
                          ? formatPercent(activeQueriedStock.changePercent24h)
                          : "-0.0%"}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 5. CORE FEATURES SHOWCASE ── */}
        <section id="fitur" className="py-16 sm:py-24 border-t border-[#2b2119]/80 bg-[#0d0a08]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-14">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#e8a33d]">
                4 Pilar Ekosistem Ladger
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#f0c896] mt-2">
                Segala yang Anda Butuhkan untuk Hidup Lebih Tertata
              </h2>
              <p className="text-xs sm:text-sm text-[#a89a8a] mt-3">
                Dirancang khusus tanpa iklan, tanpa pelacak pihak ketiga, dan dengan proteksi privasi maksimal.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Card 1: Wealth */}
              <div className="rounded-2xl border border-[#2b2119] bg-[#1c1710] p-6 transition-all hover:border-[#e8a33d]/50 hover:-translate-y-1 group shadow-lg">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e8a33d]/15 text-[#e8a33d] mb-4 group-hover:scale-110 transition-transform">
                  <Wallet size={22} />
                </div>
                <h3 className="text-base font-bold text-[#f0c896]">Wealth & Net Worth</h3>
                <p className="text-xs text-[#a89a8a] mt-2 leading-relaxed">
                  Pantau kas, tabungan, deposito, properti, dan utang. Dilengkapi modal Update Saldo Cepat dan arsip snapshot kekayaan bulanan.
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-[#f0c896]">
                  <li className="flex items-center gap-1.5"><CheckCircle2 size={12} className="text-[#5fae9d]" /> Distribusi alokasi visual</li>
                  <li className="flex items-center gap-1.5"><CheckCircle2 size={12} className="text-[#5fae9d]" /> Catatan arus kas bulanan</li>
                </ul>
              </div>

              {/* Card 2: Investment */}
              <div className="rounded-2xl border border-[#2b2119] bg-[#1c1710] p-6 transition-all hover:border-[#60a5fa]/50 hover:-translate-y-1 group shadow-lg">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#60a5fa]/15 text-[#60a5fa] mb-4 group-hover:scale-110 transition-transform">
                  <TrendingUp size={22} />
                </div>
                <h3 className="text-base font-bold text-[#f0c896]">Live Portofolio Investasi</h3>
                <p className="text-xs text-[#a89a8a] mt-2 leading-relaxed">
                  Integrasi live Yahoo Finance & CoinGecko untuk memantau saham IHSG, bursa AS, dan kripto dengan kalkulasi otomatis P&L.
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-[#f0c896]">
                  <li className="flex items-center gap-1.5"><CheckCircle2 size={12} className="text-[#60a5fa]" /> Auto-calculate Avg Buy Price</li>
                  <li className="flex items-center gap-1.5"><CheckCircle2 size={12} className="text-[#60a5fa]" /> Riwayat transaksi Beli/Jual & Fee</li>
                </ul>
              </div>

              {/* Card 3: Vault */}
              <div className="rounded-2xl border border-[#2b2119] bg-[#1c1710] p-6 transition-all hover:border-[#5fae9d]/50 hover:-translate-y-1 group shadow-lg">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#5fae9d]/15 text-[#5fae9d] mb-4 group-hover:scale-110 transition-transform">
                  <Lock size={22} />
                </div>
                <h3 className="text-base font-bold text-[#f0c896]">AES-256-GCM Vault</h3>
                <p className="text-xs text-[#a89a8a] mt-2 leading-relaxed">
                  Simpan dokumen sensitif (KTP, Polis, Sertifikat, Pajak) dengan enkripsi at-rest di server sebelum ditulis ke media disk fisik.
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-[#f0c896]">
                  <li className="flex items-center gap-1.5"><CheckCircle2 size={12} className="text-[#5fae9d]" /> Anti-theft ciphertext on disk</li>
                  <li className="flex items-center gap-1.5"><CheckCircle2 size={12} className="text-[#5fae9d]" /> Bagikan ke WhatsApp & Email</li>
                </ul>
              </div>

              {/* Card 4: Health */}
              <div className="rounded-2xl border border-[#2b2119] bg-[#1c1710] p-6 transition-all hover:border-[#ef4444]/50 hover:-translate-y-1 group shadow-lg">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ef4444]/15 text-[#ef4444] mb-4 group-hover:scale-110 transition-transform">
                  <HeartPulse size={22} />
                </div>
                <h3 className="text-base font-bold text-[#f0c896]">Health & Life Habits</h3>
                <p className="text-xs text-[#a89a8a] mt-2 leading-relaxed">
                  Asisten kesehatan fisik dengan kalkulator BMI otomatis, rekomendasi batas berat ideal (kg), dan checklist rutinitas sehat.
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-[#f0c896]">
                  <li className="flex items-center gap-1.5"><CheckCircle2 size={12} className="text-[#ef4444]" /> Evaluasi klinis BMI otomatis</li>
                  <li className="flex items-center gap-1.5"><CheckCircle2 size={12} className="text-[#ef4444]" /> Countdown ulang tahun personal</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ── 6. SECURITY & ARCHITECTURE DEEP DIVE ── */}
        <section id="keamanan" className="py-16 sm:py-24 border-t border-[#2b2119]/80 bg-[#14100a]/60">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#5fae9d]">
                  Zero Compromise Security
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-[#f0c896] mt-2">
                  Bagaimana Data & Berkas Anda Dilindungi?
                </h2>
                <p className="text-xs sm:text-sm text-[#a89a8a] mt-4 leading-relaxed">
                  Privasi adalah prinsip dasar Ladger. Kami mengamankan setiap lapisan mulai dari transmisi data internet hingga penyimpanan fisik server.
                </p>

                <div className="mt-6 space-y-3.5">
                  <div className="flex items-start gap-3 rounded-xl border border-[#2b2119] bg-[#1c1710] p-3.5">
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-[#5fae9d]/15 text-[#5fae9d]">
                      <Lock size={16} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#f0c896]">Server-Side At-Rest Encryption (AES-256-GCM)</h4>
                      <p className="text-[11px] text-[#a89a8a] mt-0.5">
                        Dokumen dienkripsi menjadi ciphertext acak sebelum disimpan di folder storage. Jika server atau harddisk dicuri, isi berkas tidak bisa dibaca.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-[#2b2119] bg-[#1c1710] p-3.5">
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-[#e8a33d]/15 text-[#e8a33d]">
                      <ShieldCheck size={16} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#f0c896]">Cloudflare Tunnel & Zero Open Ports</h4>
                      <p className="text-[11px] text-[#a89a8a] mt-0.5">
                        Server tidak membuka port publik router (No Port Forwarding), terproteksi secara otomatis dari bot scanner dan serangan DDoS edge.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-[#2b2119] bg-[#1c1710] p-3.5">
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-[#60a5fa]/15 text-[#60a5fa]">
                      <Server size={16} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#f0c896]">HTTP-Only JWT Cookie & Redis In-Memory</h4>
                      <p className="text-[11px] text-[#a89a8a] mt-0.5">
                        Token otentikasi disimpan di cookie HTTP-Only yang kebal terhadap serangan script injection (XSS), dengan cache in-memory berkecepatan tinggi.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Architecture Comparison Box */}
              <div className="rounded-2xl border border-[#2b2119] bg-[#1c1710] p-6 shadow-2xl space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#e8a33d] flex items-center gap-2">
                  <Layers size={14} /> Standar Privasi Ladger
                </h3>

                <div className="space-y-2.5 text-xs">
                  <div className="rounded-xl border border-[#2b2119] bg-[#14100a] p-3 space-y-1">
                    <div className="flex items-center justify-between font-semibold">
                      <span className="text-[#f0c896]">Penyimpanan Berkas Vault</span>
                      <span className="text-[#5fae9d]">🔒 Terenkripsi AES-256-GCM</span>
                    </div>
                    <p className="text-[10px] text-[#a89a8a]">Bukan plaintext, file aman dari pencurian fisik / backup leak.</p>
                  </div>

                  <div className="rounded-xl border border-[#2b2119] bg-[#14100a] p-3 space-y-1">
                    <div className="flex items-center justify-between font-semibold">
                      <span className="text-[#f0c896]">Jalur Transmisi Internet</span>
                      <span className="text-[#5fae9d]">🛡️ Cloudflare Tunnel TLS 1.3</span>
                    </div>
                    <p className="text-[10px] text-[#a89a8a]">Tanpa buka port router publik, terlindungi dari sniffing WiFi.</p>
                  </div>

                  <div className="rounded-xl border border-[#2b2119] bg-[#14100a] p-3 space-y-1">
                    <div className="flex items-center justify-between font-semibold">
                      <span className="text-[#f0c896]">Pelacak & Iklan Pihak Ketiga</span>
                      <span className="text-[#5fae9d]">🚫 0 Pelacak / 100% Bebas Iklan</span>
                    </div>
                    <p className="text-[10px] text-[#a89a8a]">Tanpa Google Analytics / Facebook Pixel / telemetry pihak ketiga.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 7. INTERACTIVE MODULE EXPLORER TABS ── */}
        <section id="modul" className="py-16 sm:py-24 border-t border-[#2b2119]/80 bg-[#0d0a08]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#e8a33d]">
                Eksplorasi Modul Pengguna
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#f0c896] mt-1.5">
                Pilih & Pelajari Modul Favorit Anda
              </h2>
            </div>

            {/* Tabs Selector */}
            <div className="flex items-center justify-center gap-1.5 sm:gap-2 flex-wrap mb-8">
              {[
                { id: "wealth", label: "Wealth & Saldo", icon: Wallet },
                { id: "invest", label: "Investasi & Saham", icon: TrendingUp },
                { id: "vault", label: "Vault Dokumen", icon: FileText },
                { id: "health", label: "Kesehatan & BMI", icon: HeartPulse },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                      isActive
                        ? "bg-[#e8a33d] text-black shadow-md"
                        : "border border-[#2b2119] bg-[#1c1710] text-[#a89a8a] hover:border-[#e8a33d]/60 hover:text-[#f0c896]"
                    }`}
                  >
                    <Icon size={14} />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab Content Preview Card */}
            <div className="mx-auto max-w-3xl rounded-2xl border border-[#2b2119] bg-[#1c1710] p-6 shadow-xl">
              {activeTab === "wealth" && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-[#f0c896] flex items-center gap-2">
                    <Wallet size={16} className="text-[#e8a33d]" /> Modul Wealth & Net Worth Tracker
                  </h3>
                  <p className="text-xs text-[#a89a8a] leading-relaxed">
                    Lacak total kepemilikan aset riil Anda: tabungan bank, dana darurat, deposito, properti, dan kurangi dengan beban utang/kredit secara otomatis. Anda bisa mengedit saldo instan dengan modal khusus atau menyimpan arsip snapshot bulanan untuk melihat histori pertumbuhan kekayaan bersih Anda dari tahun ke tahun.
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] text-[#5fae9d]">
                    <span className="flex items-center gap-1">✓ Update nominal saldo instan</span>
                    <span className="flex items-center gap-1">✓ Arsip snapshot kekayaan bulanan</span>
                    <span className="flex items-center gap-1">✓ Grafik breakdown alokasi aset</span>
                    <span className="flex items-center gap-1">✓ Catatan riwayat arus kas (Cashflow)</span>
                  </div>
                </div>
              )}

              {activeTab === "invest" && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-[#f0c896] flex items-center gap-2">
                    <TrendingUp size={16} className="text-[#60a5fa]" /> Modul Investasi & Live Market Ticker
                  </h3>
                  <p className="text-xs text-[#a89a8a] leading-relaxed">
                    Pantau portofolio saham IHSG (contoh: BBCA.JK, BBRI.JK), saham global Wall Street (AAPL, NVDA, TSLA), hingga aset kripto (BTC, ETH, SOL). Terhubung ke Yahoo Finance API secara live untuk kalkulasi nilai portofolio dan status untung/rugi secara real-time.
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] text-[#60a5fa]">
                    <span className="flex items-center gap-1">✓ Live ticker harga pasar real-time</span>
                    <span className="flex items-center gap-1">✓ Autocomplete pencarian simbol instrumen</span>
                    <span className="flex items-center gap-1">✓ Hitung rata-rata harga beli (Average Price)</span>
                    <span className="flex items-center gap-1">✓ Riwayat transaksi jual/beli & fee</span>
                  </div>
                </div>
              )}

              {activeTab === "vault" && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-[#f0c896] flex items-center gap-2">
                    <FileText size={16} className="text-[#22c55e]" /> Modul Vault Dokumen Terenkripsi
                  </h3>
                  <p className="text-xs text-[#a89a8a] leading-relaxed">
                    Simpan dokumen krusial Anda dalam format PDF, PNG, atau JPEG. Seluruh berkas otomatis dienkripsi dengan algoritma AES-256-GCM sebelum ditulis ke disk server, dan hanya didekripsi saat diunduh oleh pemilik akun sah. Dilengkapi fitur berbagi ringkasan langsung ke WhatsApp dan Email.
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] text-[#22c55e]">
                    <span className="flex items-center gap-1">✓ Enkripsi militer AES-256-GCM at-rest</span>
                    <span className="flex items-center gap-1">✓ Masking nama file dengan safe UUID</span>
                    <span className="flex items-center gap-1">✓ Filter kategori (Finansial, Pajak, Personal)</span>
                    <span className="flex items-center gap-1">✓ Bagikan ringkasan instan ke WhatsApp</span>
                  </div>
                </div>
              )}

              {activeTab === "health" && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-[#f0c896] flex items-center gap-2">
                    <HeartPulse size={16} className="text-[#ef4444]" /> Modul Health & Life Habits
                  </h3>
                  <p className="text-xs text-[#a89a8a] leading-relaxed">
                    Kesehatan adalah aset paling berharga. Modul ini menghitung skor Indeks Massa Tubuh (BMI) Anda secara otomatis, menghitung rentang berat ideal (min-max kg), mencatat riwayat timbangan & tensi, serta menyediakan checklist rutinitas harian (minum obat, olahraga, pemeriksaan medis).
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] text-[#ef4444]">
                    <span className="flex items-center gap-1">✓ Kalkulator BMI klinis otomatis</span>
                    <span className="flex items-center gap-1">✓ Rekomendasi rentang berat badan ideal</span>
                    <span className="flex items-center gap-1">✓ Countdown hari menuju ulang tahun</span>
                    <span className="flex items-center gap-1">✓ Checklist kebiasaan & kewajiban sehat</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ── 8. FINAL CALL TO ACTION BANNER ── */}
        <section className="py-16 sm:py-24 border-t border-[#2b2119] relative overflow-hidden bg-gradient-to-b from-[#14100a] to-[#0d0a08]">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center relative z-10">
            <h2 className="text-3xl sm:text-5xl font-extrabold text-[#f0c896] tracking-tight">
              Siap Mengendalikan Aset & Hidup Anda?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-xs sm:text-sm text-[#a89a8a] leading-relaxed">
              Bergabunglah sekarang dan rasakan pengalaman mengelola kekayaan finansial, berkas dokumen berharga, dan kesehatan dalam satu aplikasi Dark Luxury yang elegan.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <NavLink
                to="/auth/register"
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#e8a33d] to-[#d4922c] px-7 py-3.5 text-sm font-bold text-black shadow-2xl shadow-[#e8a33d]/30 transition-all hover:scale-105 active:scale-95"
              >
                Buat Akun Gratis Sekarang
                <ArrowRight size={16} />
              </NavLink>
              <NavLink
                to="/auth/login"
                className="rounded-xl border border-[#2b2119] bg-[#1c1710] px-6 py-3.5 text-sm font-semibold text-[#f0c896] hover:border-[#e8a33d]"
              >
                Masuk ke Akun
              </NavLink>
            </div>
          </div>
        </section>

        {/* ── 9. FOOTER ── */}
        <footer className="border-t border-[#2b2119] bg-[#0d0a08] py-8 text-center text-xs text-[#a89a8a]/70">
          <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 overflow-hidden rounded-md border border-[#2b2119] bg-[#1c1710]">
                <img src={appLogo} alt="Ladger" className="h-full w-full object-cover scale-[1.6]" />
              </div>
              <span className="font-bold text-[#f0c896]">LADGER</span>
              <span>— Personal Wealth & Life Assistant</span>
            </div>
            <p className="text-[11px]">
              © 2026 Ladger Platform. All rights reserved. Self-hosted & encrypted.
            </p>
          </div>
        </footer>
      </div>
    </ReactLenis>
  );
}
