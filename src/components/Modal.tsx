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
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
      style={{ backdropFilter: "blur(4px)", backgroundColor: "rgba(0,0,0,0.65)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        data-lenis-prevent
        className={`relative flex max-h-[90vh] w-full flex-col ${width} rounded-2xl border border-[#2b2119] bg-[#1c1710] shadow-2xl overflow-hidden`}
        style={{ animation: "slideUp 0.18s ease-out" }}
      >
        {/* Header (Fixed) */}
        <div className="flex flex-shrink-0 items-center justify-between border-b border-[#2b2119] px-4 sm:px-6 py-3 sm:py-4">
          <h2 className="text-xs sm:text-sm font-semibold text-[#f0c896] truncate pr-2">{title}</h2>
          <button
            onClick={onClose}
            className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg text-[#a89a8a] transition-colors hover:bg-[#2b2119] hover:text-[#f0c896]"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body (Scrollable) */}
        <div data-lenis-prevent className="flex-1 overflow-y-auto px-4 sm:px-6 py-3.5 sm:py-5">{children}</div>

        {/* Footer (Fixed) */}
        {footer && (
          <div className="flex flex-shrink-0 items-center justify-end gap-2.5 sm:gap-3 border-t border-[#2b2119] bg-[#1c1710] px-4 sm:px-6 py-3 sm:py-4">
            {footer}
          </div>
        )}
      </div>

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
