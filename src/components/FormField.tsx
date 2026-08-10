// src/components/FormField.tsx
import React from "react";

interface FormFieldProps {
  label: string;
  children: React.ReactNode;
  className?: string;
}

export default function FormField({ label, children, className = "" }: FormFieldProps) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label className="text-[10px] font-semibold uppercase tracking-wider text-[#a89a8a]">
        {label}
      </label>
      {children}
    </div>
  );
}
