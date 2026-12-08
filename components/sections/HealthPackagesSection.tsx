"use client";

import React from "react";
import Link from "next/link";
import { Check, ShieldCheck } from "lucide-react";
import { HEALTH_PACKAGES } from "@/data/hospital-data";
import { formatCurrency } from "@/lib/utils";
import { RevealText } from "@/components/ui/RevealText";
import { useApp } from "@/hooks/useAppContext";

export function HealthPackagesSection() {
  const { region } = useApp();

  return (
    <section className="cv-auto py-20 sm:py-24 bg-[#EAE1D5]/40 dark:bg-[#0B2933]/35">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#0F6E5A] dark:text-[#3DDBB5]">
            Preventive Longevity Packages
          </span>
          <RevealText
            text="Transparent Screening Plans"
            as="h2"
            className="mt-2 font-serif text-3xl sm:text-5xl font-semibold text-[#0A1A1F] dark:text-white"
          />
          <p className="mt-3 text-sm sm:text-base text-[#445B63] dark:text-[#9CB8C0]">
            Complete diagnostic panels finished in a single morning—eligible for corporate and private insurance reimbursement.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {HEALTH_PACKAGES.map((pkg) => (
            <div
              key={pkg.id}
              className={`rounded-3xl p-8 flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1.5 ${
                pkg.featured
                  ? "bg-[#0B3C49] text-white shadow-2xl ring-2 ring-[#3DDBB5]"
                  : "glass-card text-[#0A1A1F] dark:text-white shadow-md"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      pkg.featured
                        ? "bg-[#3DDBB5] text-[#061920]"
                        : "bg-[#0B3C49]/10 dark:bg-white/10 text-[#0B3C49] dark:text-[#3DDBB5]"
                    }`}
                  >
                    {pkg.tag}
                  </span>
                  {pkg.insuranceEligible && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        pkg.featured
                          ? "bg-white/15 text-[#7CEAD0]"
                          : "bg-[#3DDBB5]/20 text-[#0B3C49] dark:text-[#3DDBB5]"
                      }`}
                    >
                      <ShieldCheck className="h-3.5 w-3.5" /> Insurance Eligible
                    </span>
                  )}
                </div>

                <h3 className="mt-5 font-serif text-2xl font-semibold">
                  {pkg.name}
                </h3>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="font-serif text-4xl font-bold">
                    {formatCurrency(pkg.price, region)}
                  </span>
                  <span
                    className={`text-xs ${
                      pkg.featured ? "text-white/70" : "text-[#445B63] dark:text-[#9CB8C0]"
                    }`}
                  >
                    / all-inclusive
                  </span>
                </div>

                <ul className="mt-6 space-y-3 text-sm">
                  {pkg.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check
                        className={`h-4 w-4 mt-0.5 shrink-0 ${
                          pkg.featured ? "text-[#3DDBB5]" : "text-[#24B391]"
                        }`}
                      />
                      <span
                        className={
                          pkg.featured
                            ? "text-white/90"
                            : "text-[#0A1A1F]/85 dark:text-white/85"
                        }
                      >
                        {feat}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={`/online-services?package=${pkg.id}`}
                className={`mt-8 block w-full rounded-full py-3.5 text-center text-sm font-semibold transition-colors ${
                  pkg.featured
                    ? "bg-[#3DDBB5] text-[#061920] hover:bg-[#7CEAD0]"
                    : "bg-[#0B3C49] text-white dark:bg-[#3DDBB5] dark:text-[#061920] hover:opacity-90"
                }`}
              >
                Book Checkup Package
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
