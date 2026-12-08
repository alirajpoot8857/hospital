"use client";

import React from "react";
import { Counter } from "@/components/ui/Counter";

const STATS = [
  { label: "Patients Healed", value: 148000, suffix: "+", decimals: 0 },
  { label: "Board-Certified Doctors", value: 86, suffix: "+", decimals: 0 },
  { label: "Years of Clinical Trust", value: 16, suffix: "", decimals: 0 },
  { label: "Clinical Success Rate", value: 99.4, suffix: "%", decimals: 1 },
];

export function StatsSection() {
  return (
    <section className="cv-auto py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-4xl bg-gradient-to-br from-[#0B3C49] via-[#105061] to-[#16687D] p-8 sm:p-14 text-white shadow-2xl relative overflow-hidden">
          <div
            className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(61,219,181,0.22) 0%, transparent 70%)" }}
          />
          <div
            className="pointer-events-none absolute -left-20 -bottom-20 h-72 w-72 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(255,122,107,0.22) 0%, transparent 70%)" }}
          />

          <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
            {STATS.map((s) => (
              <div key={s.label} className="space-y-2">
                <div className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#3DDBB5] tabular-nums">
                  <Counter
                    end={s.value}
                    suffix={s.suffix}
                    decimals={s.decimals}
                  />
                </div>
                <p className="text-xs sm:text-sm font-medium uppercase tracking-wider text-white/80">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
