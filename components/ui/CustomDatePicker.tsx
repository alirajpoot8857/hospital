"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatRegionalDate, type RegionCode } from "@/lib/region";

interface CustomDatePickerProps {
  value: string; // YYYY-MM-DD
  onChange: (value: string) => void;
  minDate?: string;
  region?: RegionCode;
  className?: string;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function toISO(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function CustomDatePicker({
  value,
  onChange,
  minDate,
  region = "US",
  className,
}: CustomDatePickerProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const todayISO = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const effectiveMin = minDate || todayISO;

  const initialParts = (value || todayISO).split("-").map(Number);
  const [viewYear, setViewYear] = useState(initialParts[0] || new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(
    (initialParts[1] ? initialParts[1] - 1 : new Date().getMonth())
  );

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

  const days = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: { day: number; iso: string; disabled: boolean }[] = [];

    for (let i = 0; i < firstDay; i++) {
      cells.push({ day: 0, iso: `empty-${i}`, disabled: true });
    }
    for (let d = 1; d <= totalDays; d++) {
      const iso = toISO(viewYear, viewMonth, d);
      cells.push({ day: d, iso, disabled: iso < effectiveMin });
    }
    return cells;
  }, [viewYear, viewMonth, effectiveMin]);

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  return (
    <div ref={wrapRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex w-full items-center justify-between rounded-2xl bg-white/90 dark:bg-[#061920] px-4 py-3 text-sm border transition-all",
          open
            ? "border-[#3DDBB5] ring-2 ring-[#3DDBB5]/30 shadow-md"
            : "border-[#0B3C49]/15 dark:border-white/15 hover:border-[#3DDBB5]/60"
        )}
      >
        <span className="font-medium text-[#0A1A1F] dark:text-white">
          {value ? formatRegionalDate(value, region) : "Select date"}
        </span>
        <CalendarIcon className="h-4 w-4 text-[#0B3C49] dark:text-[#3DDBB5]" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute left-0 z-40 mt-2 w-80 rounded-3xl border border-[#0B3C49]/15 dark:border-[#3DDBB5]/25 bg-white/98 dark:bg-[#0B2933]/98 backdrop-blur-xl p-4 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <span className="font-serif text-base font-semibold text-[#0A1A1F] dark:text-white">
                {MONTHS[viewMonth]} {viewYear}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  aria-label="Previous month"
                  className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#0B3C49]/10 dark:hover:bg-white/10"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  aria-label="Next month"
                  className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#0B3C49]/10 dark:hover:bg-white/10"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Weekdays */}
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold uppercase text-[#445B63] dark:text-[#9CB8C0] mb-1.5">
              {WEEKDAYS.map((w) => (
                <span key={w} className="py-1">
                  {w}
                </span>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-1 text-center text-xs">
              {days.map((cell) => {
                if (cell.day === 0) {
                  return <span key={cell.iso} />;
                }
                const isSelected = cell.iso === value;
                const isToday = cell.iso === todayISO;
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    disabled={cell.disabled}
                    onClick={() => {
                      onChange(cell.iso);
                      setOpen(false);
                    }}
                    className={cn(
                      "h-9 w-9 mx-auto flex items-center justify-center rounded-xl font-medium transition-all",
                      cell.disabled
                        ? "opacity-30 cursor-not-allowed"
                        : isSelected
                          ? "bg-[#0B3C49] text-white dark:bg-[#3DDBB5] dark:text-[#061920] font-bold shadow-md scale-105"
                          : isToday
                            ? "ring-1 ring-[#3DDBB5] text-[#0B3C49] dark:text-[#3DDBB5] font-bold hover:bg-[#3DDBB5]/15"
                            : "text-[#0A1A1F] dark:text-white hover:bg-[#3DDBB5]/15"
                    )}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>

            {/* Quick Footer */}
            <div className="mt-3 pt-2.5 border-t border-[#0B3C49]/10 dark:border-white/10 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  const t = new Date(Date.now() + 86400000);
                  setViewYear(t.getFullYear());
                  setViewMonth(t.getMonth());
                  onChange(t.toISOString().slice(0, 10));
                  setOpen(false);
                }}
                className="font-semibold text-[#0F6E5A] dark:text-[#3DDBB5] hover:underline"
              >
                Tomorrow
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[#445B63] dark:text-[#9CB8C0] hover:underline"
              >
                Close
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
