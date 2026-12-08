"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { Marquee } from "@/components/ui/Marquee";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { useApp } from "@/hooks/useAppContext";

export interface InsurancePartnerSummary {
  id: string;
  slug: string;
  name: string;
  region: string;
  type: string;
  logo: string;
  coverageRate: number;
}

export function InsuranceMarqueeSection({
  providers,
}: {
  providers: InsurancePartnerSummary[];
}) {
  const { region } = useApp();
  const regionalProviders = providers.filter((p) => p.region === region);
  const displayList = regionalProviders.length ? regionalProviders : providers;

  return (
    <section className="cv-auto py-16 sm:py-20 border-y border-[#0B3C49]/10 dark:border-white/10 bg-white/40 dark:bg-[#0B2933]/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#0F6E5A] dark:text-[#3DDBB5]">
            <ShieldCheck className="h-4 w-4" />{" "}
            {region === "US"
              ? "US Commercial, Medicare & Medicaid"
              : "UK Private Insurers & NHS Pathway"}
          </span>
          <h2 className="mt-2 font-serif text-2xl sm:text-4xl font-semibold text-[#0A1A1F] dark:text-white">
            Seamless Insurance & Direct Coverage
          </h2>
        </div>

        <Link href="/insurance">
          <MagneticButton className="rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-6 py-3 text-sm font-semibold text-white dark:text-[#061920] shadow-lg">
            Check Your Coverage <ArrowRight className="ml-2 h-4 w-4" />
          </MagneticButton>
        </Link>
      </div>

      <Marquee className="py-2">
        {displayList.map((p) => (
          <Link
            key={p.id}
            href={`/insurance?provider=${p.slug}`}
            className="flex items-center gap-3.5 rounded-3xl glass-card px-5 py-3.5 shadow-sm hover:border-[#3DDBB5] transition-colors"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.logo}
              alt={p.name}
              className="h-10 w-24 rounded-xl object-contain"
            />
            <div>
              <p className="text-sm font-semibold text-[#0A1A1F] dark:text-white whitespace-nowrap">
                {p.name}
              </p>
              <p className="text-[11px] text-[#0F6E5A] dark:text-[#3DDBB5]">
                {p.type} • Up to {p.coverageRate}% covered
              </p>
            </div>
          </Link>
        ))}
      </Marquee>
    </section>
  );
}
