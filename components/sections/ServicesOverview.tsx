"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Baby,
  Bone,
  Brain,
  Eye,
  HeartPulse,
  Microscope,
  Smile,
  Sparkles,
} from "lucide-react";
import { RevealText } from "@/components/ui/RevealText";
import { TiltCard } from "@/components/ui/TiltCard";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  HeartPulse,
  Brain,
  Baby,
  Bone,
  Smile,
  Eye,
  Sparkles,
  Microscope,
};

export interface DeptSummary {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  iconName: string;
  image: string;
  location: string;
  treatments: string[];
}

export function ServicesOverview({ departments }: { departments: DeptSummary[] }) {
  return (
    <section className="cv-auto relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#0F6E5A] dark:text-[#3DDBB5]">
              Centers of Clinical Excellence
            </span>
            <RevealText
              text="Eight Specialized Wings, One Standard of Grace."
              as="h2"
              underline
              className="mt-3 font-serif text-3xl sm:text-5xl font-semibold text-[#0A1A1F] dark:text-white max-w-2xl"
            />
          </div>
          <Link
            href="/services"
            className="group inline-flex items-center gap-2 rounded-full border border-[#0B3C49]/20 dark:border-[#3DDBB5]/30 px-5 py-2.5 text-sm font-semibold hover:bg-[#0B3C49] hover:text-white dark:hover:bg-[#3DDBB5] dark:hover:text-[#061920] transition-colors self-start"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#3DDBB5]" />
            <span className="relative">
              Explore All Treatments
              <span className="block h-[1.5px] w-0 bg-current transition-all duration-300 group-hover:w-full" />
            </span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {departments.map((dept) => {
            const Icon = ICON_MAP[dept.iconName] || HeartPulse;
            return (
              <div key={dept.id}>
                <TiltCard cursorLabel="View" className="h-full">
                  <Link
                    href={`/departments/${dept.slug}`}
                    className="group flex h-full flex-col justify-between rounded-3xl glass-card p-6 hover:border-[#3DDBB5] transition-colors duration-300 shadow-sm hover:shadow-xl"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B3C49]/10 dark:bg-[#3DDBB5]/15 text-[#0B3C49] dark:text-[#3DDBB5] group-hover:bg-[#0B3C49] group-hover:text-white dark:group-hover:bg-[#3DDBB5] dark:group-hover:text-[#061920] transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
                          <Icon className="h-6 w-6 transition-transform duration-300 group-hover:scale-110" />
                        </div>
                        <ArrowUpRight className="h-5 w-5 text-[#445B63] dark:text-[#9CB8C0] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </div>
                      <h3 className="mt-5 font-serif text-2xl font-semibold text-[#0A1A1F] dark:text-white">
                        {dept.name}
                      </h3>
                      <p className="mt-2 text-sm text-[#445B63] dark:text-[#9CB8C0] leading-relaxed">
                        {dept.tagline}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#0B3C49]/10 dark:border-white/10 flex items-center justify-between text-xs font-medium text-[#0F6E5A] dark:text-[#3DDBB5]">
                      <span>{dept.location}</span>
                      <span>{dept.treatments.length} Core Programs</span>
                    </div>
                  </Link>
                </TiltCard>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
