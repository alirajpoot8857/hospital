import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { ArrowRight, Clock, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { RevealText } from "@/components/ui/RevealText";
import { TiltCard } from "@/components/ui/TiltCard";
import { RegionalPrice } from "@/components/ui/RegionalPrice";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Treatments & Clinical Services",
  description:
    "Explore procedures, transparent pricing ranges, and insurance eligibility at AuraCare Hospital.",
};

export default async function ServicesPage() {
  const services = await prisma.service.findMany({
    include: { department: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-14">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#24B391] dark:text-[#3DDBB5]">
            Transparent Procedures & Pricing
          </span>
          <RevealText
            text="Evidence-Based Treatments With Clear Estimates."
            as="h1"
            immediate
            className="mt-3 font-serif text-4xl sm:text-6xl font-semibold text-[#0A1A1F] dark:text-white"
          />
          <p className="mt-4 text-base text-[#445B63] dark:text-[#9CB8C0]">
            View clinical pathways, duration, transparent fee brackets, and cashless insurance eligibility before you book.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((s) => (
            <TiltCard key={s.id} cursorLabel="View">
              <Link
                href={`/services/${s.slug}`}
                className="group h-full flex flex-col justify-between overflow-hidden rounded-3xl glass-card shadow-sm hover:shadow-xl transition-all"
              >
                <div>
                  <div className="relative h-52 w-full overflow-hidden">
                    <Image
                      src={s.image}
                      alt={s.name}
                      fill
                      sizes="400px"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#061920]/75 via-transparent to-transparent" />
                    <span className="absolute top-4 left-4 rounded-full bg-[#0B3C49]/85 px-3 py-1 text-[11px] font-semibold text-[#3DDBB5]">
                      {s.department.name}
                    </span>
                    {s.insuranceEligible && (
                      <span className="absolute top-4 right-4 inline-flex items-center gap-1 rounded-full bg-[#3DDBB5] px-2.5 py-1 text-[11px] font-bold text-[#061920]">
                        <ShieldCheck className="h-3.5 w-3.5" /> Insurance Eligible
                      </span>
                    )}
                  </div>

                  <div className="p-6 space-y-2.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#24B391] dark:text-[#3DDBB5]">
                      {s.category}
                    </span>
                    <h2 className="font-serif text-2xl font-semibold text-[#0A1A1F] dark:text-white">
                      {s.name}
                    </h2>
                    <p className="text-sm text-[#445B63] dark:text-[#9CB8C0] line-clamp-2">
                      {s.shortDesc}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-4 border-t border-[#0B3C49]/10 dark:border-white/10 flex items-center justify-between">
                  <div>
                    <span className="block text-[10px] uppercase text-[#445B63] dark:text-[#9CB8C0]">
                      Estimated Range
                    </span>
                    <span className="text-sm font-bold text-[#0B3C49] dark:text-[#3DDBB5]">
                      <RegionalPrice amountUSD={s.priceMin} /> –{" "}
                      <RegionalPrice amountUSD={s.priceMax} />
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#445B63] dark:text-[#9CB8C0]">
                    <Clock className="h-3.5 w-3.5" /> {s.durationMins}m
                    <ArrowRight className="h-4 w-4 text-[#0B3C49] dark:text-[#3DDBB5]" />
                  </div>
                </div>
              </Link>
            </TiltCard>
          ))}
        </div>
      </div>
    </div>
  );
}
