// src/components/PWAInstallPrompt.tsx
import { useState, useEffect } from "react";
import { Download, X, Smartphone, Share, PlusSquare } from "lucide-react";
import appLogo from "@/assets/screenshot-20260809-105119.png";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export default function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSModal, setShowIOSModal] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if already running in standalone mode (installed app)
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true;

    if (isStandalone) {
      return;
    }

    // Check if dismissed recently in this session
    const isDismissed = sessionStorage.getItem("ladger_pwa_dismissed");
    if (isDismissed) {
      return;
    }

    // Detect iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    // Listen for BeforeInstallPrompt on Android / Chromium / Desktop
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setIsVisible(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // If iOS and not standalone, show after a short delay
    if (isIosDevice) {
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 3000);
      return () => clearTimeout(timer);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (isIOS) {
      setShowIOSModal(true);
      return;
    }

    if (!deferredPrompt) return;

    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === "accepted") {
      setIsVisible(false);
      setDeferredPrompt(null);
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
    sessionStorage.setItem("ladger_pwa_dismissed", "true");
  };

  if (!isVisible) return null;

  return (
    <>
      {/* Floating Bottom Banner */}
      <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-sm z-50 animate-fadeIn">
        <div className="liquid-glass-panel p-3.5 sm:p-4 rounded-2xl border border-sky-500/30 bg-[#060810]/90 backdrop-blur-2xl shadow-[0_12px_40px_rgba(0,0,0,0.8)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-white/20 bg-white/10 shadow-md">
              <img
                src={appLogo}
                alt="Ladger App"
                className="h-full w-full object-cover object-center scale-[1.5]"
              />
            </div>
            <div className="text-left">
              <h4 className="text-xs font-black text-white flex items-center gap-1.5">
                Install Ladger App
                <span className="liquid-glass-pill px-1.5 py-0.2 text-[8px] font-extrabold text-sky-400">
                  PWA
                </span>
              </h4>
              <p className="text-[10.5px] text-slate-400 leading-tight mt-0.5">
                Akses cepat & pengalaman seperti aplikasi native.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleInstallClick}
              className="liquid-glass-btn-primary px-3 py-1.5 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <Download size={13} />
              Install
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Tutup banner install"
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* iOS Instructions Modal */}
      {showIOSModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="liquid-glass-panel w-full max-w-sm p-6 rounded-2xl border border-white/20 bg-[#060810]/95 text-left space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone size={18} className="text-sky-400" />
                <h3 className="text-sm font-black text-white">Install di iPhone / iPad</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSModal(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-xs text-slate-300">
              Untuk menginstal Ladger di perangkat iOS (Safari):
            </p>

            <ol className="text-xs text-slate-300 space-y-2.5 list-decimal list-inside bg-white/[0.04] p-3 rounded-xl border border-white/10">
              <li className="flex items-center gap-2">
                <Share size={15} className="text-sky-400 shrink-0" />
                <span>Tekan tombol <strong>Bagikan (Share)</strong> di bilah bawah browser Safari.</span>
              </li>
              <li className="flex items-center gap-2">
                <PlusSquare size={15} className="text-sky-400 shrink-0" />
                <span>Gulir dan pilih <strong>"Tambah ke Layar Utama" (Add to Home Screen)</strong>.</span>
              </li>
              <li>
                <span>Tekan <strong>Tambah (Add)</strong> di pojok kanan atas.</span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => {
                setShowIOSModal(false);
                setIsVisible(false);
              }}
              className="liquid-glass-btn-primary w-full py-2.5 text-xs font-bold text-white rounded-xl"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
}
