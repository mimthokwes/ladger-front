// src/components/Modal.tsx
import React, { useEffect } from "react";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  width?: string;
}

export default function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  width = "max-w-lg",
}: ModalProps) {
  // Close on Escape key
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-md bg-black/60"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        data-lenis-prevent
        className={`liquid-glass-panel relative flex max-h-[90vh] w-full flex-col ${width} rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.8)] overflow-hidden`}
        style={{ animation: "slideUp 0.22s cubic-bezier(0.16, 1, 0.3, 1)" }}
      >
        {/* Header (Fixed) */}
        <div className="flex flex-shrink-0 items-center justify-between border-b border-[var(--glass-border)] px-4 sm:px-6 py-3.5 sm:py-4 bg-[var(--glass-bg)]">
          <h2 className="text-xs sm:text-sm font-bold text-[var(--text-h)] truncate pr-2">{title}</h2>
          <button
            onClick={onClose}
            className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-xl text-neutral-400 transition-colors hover:bg-[var(--glass-bg-hover)] hover:text-[var(--text-h)]"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body (Scrollable) */}
        <div data-lenis-prevent className="flex-1 overflow-y-auto px-4 sm:px-6 py-3.5 sm:py-5">{children}</div>

        {/* Footer (Fixed) */}
        {footer && (
          <div className="flex flex-shrink-0 items-center justify-end gap-2.5 sm:gap-3 border-t border-[var(--glass-border)] bg-[var(--glass-bg)] px-4 sm:px-6 py-3 sm:py-4">
            {footer}
          </div>
        )}
      </div>

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(18px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  );
}

