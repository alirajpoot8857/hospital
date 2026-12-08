"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AuraSelectOption {
  value: string;
  label: string;
  sublabel?: string;
}

interface AuraSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: AuraSelectOption[];
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
}

export function AuraSelect({
  value,
  onChange,
  options,
  placeholder = "Select an option...",
  className,
  ariaLabel,
}: AuraSelectProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    const onDocDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div ref={wrapRef} className={cn("relative", className)}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-2xl bg-white/90 dark:bg-[#061920] px-4 py-3 text-left text-sm border transition-all",
          open
            ? "border-[#3DDBB5] ring-2 ring-[#3DDBB5]/30 shadow-md"
            : "border-[#0B3C49]/15 dark:border-white/15 hover:border-[#3DDBB5]/60"
        )}
      >
        <span
          className={cn(
            "truncate font-medium",
            selected
              ? "text-[#0A1A1F] dark:text-white"
              : "text-[#445B63]/70 dark:text-white/50"
          )}
        >
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-[#0B3C49] dark:text-[#3DDBB5] transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute left-0 right-0 z-40 mt-2 max-h-64 overflow-y-auto rounded-2xl border border-[#0B3C49]/15 dark:border-[#3DDBB5]/25 bg-white/98 dark:bg-[#0B2933]/98 backdrop-blur-xl p-1.5 shadow-2xl"
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm transition-colors",
                    isSelected
                      ? "bg-[#0B3C49] text-white dark:bg-[#3DDBB5] dark:text-[#061920] font-semibold"
                      : "text-[#0A1A1F] dark:text-white hover:bg-[#3DDBB5]/15"
                  )}
                >
                  <div className="min-w-0">
                    <p className="truncate">{opt.label}</p>
                    {opt.sublabel && (
                      <p
                        className={cn(
                          "text-[11px] truncate",
                          isSelected
                            ? "text-white/75 dark:text-[#061920]/75"
                            : "text-[#445B63] dark:text-[#9CB8C0]"
                        )}
                      >
                        {opt.sublabel}
                      </p>
                    )}
                  </div>
                  {isSelected && <Check className="h-4 w-4 shrink-0" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
