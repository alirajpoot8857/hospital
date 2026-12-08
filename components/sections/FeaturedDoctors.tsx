"use client";

import React, { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ShieldCheck,
  Star,
} from "lucide-react";
import { RevealText } from "@/components/ui/RevealText";
import { TiltCard } from "@/components/ui/TiltCard";
import { formatCurrency } from "@/lib/utils";
import { useApp } from "@/hooks/useAppContext";

export interface DoctorSummary {
  id: string;
  name: string;
  title: string;
  specialty: string;
  departmentName: string;
  experienceYears: number;
  rating: number;
  reviewCount: number;
  consultationFee: number;
  image: string;
  availableNow: boolean;
  acceptedInsurance: string[];
}

export function FeaturedDoctors({ doctors }: { doctors: DoctorSummary[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const { region } = useApp();

  const scrollBy = (offset: number) => {
    scrollerRef.current?.scrollBy({ left: offset, behavior: "smooth" });
  };

  return (
    <section className="cv-auto py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#0F6E5A] dark:text-[#3DDBB5]">
              Fellowship-Trained Specialists
            </span>
            <RevealText
              text="Meet Our Featured Physicians"
              as="h2"
              underline
              className="mt-2 font-serif text-3xl sm:text-5xl font-semibold text-[#0A1A1F] dark:text-white"
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollBy(-360)}
              aria-label="Previous doctors"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#0B3C49]/20 dark:border-white/20 hover:bg-[#0B3C49] hover:text-white dark:hover:bg-[#3DDBB5] dark:hover:text-[#061920] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(360)}
              aria-label="Next doctors"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#0B3C49]/20 dark:border-white/20 hover:bg-[#0B3C49] hover:text-white dark:hover:bg-[#3DDBB5] dark:hover:text-[#061920] transition-colors"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
            <Link
              href="/doctors"
              className="ml-2 rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white dark:text-[#061920]"
            >
              All Specialists
            </Link>
          </div>
        </div>

        <div
          ref={scrollerRef}
          data-cursor="drag"
          className="flex gap-6 overflow-x-auto pb-6 snap-x snap-mandatory scrollbar-none"
        >
          {doctors.map((doc) => (
            <div
              key={doc.id}
              className="shrink-0 w-[84vw] sm:w-[330px] snap-start"
            >
              <TiltCard cursorLabel="Book">
                <div className="group overflow-hidden rounded-3xl glass-card shadow-md hover:shadow-2xl transition-shadow flex flex-col h-full">
                  <div className="relative h-72 w-full overflow-hidden">
                    <Image
                      src={doc.image}
                      alt={doc.name}
                      fill
                      sizes="340px"
                      className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#061920]/85 via-transparent to-transparent" />
                    {doc.availableNow && (
                      <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-[#0B3C49]/85 backdrop-blur-md px-3 py-1 text-[11px] font-semibold text-[#3DDBB5]">
                        <span className="h-2 w-2 rounded-full bg-[#3DDBB5] animate-pulse" />
                        Available Today
                      </span>
                    )}
                    <span className="absolute top-4 right-4 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-[#0A1A1F]">
                      <Star className="h-3.5 w-3.5 fill-[#FF7A6B] text-[#FF7A6B]" />
                      {doc.rating.toFixed(1)}
                    </span>

                    <div className="absolute bottom-4 left-4 right-4 text-white transition-transform duration-300 group-hover:-translate-y-8">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#3DDBB5]">
                        {doc.departmentName}
                      </p>
                      <h3 className="font-serif text-xl font-semibold">
                        {doc.name}
                      </h3>
                    </div>

                    {/* Slide-up Book overlay on hover */}
                    <Link
                      href={`/book?doctorId=${doc.id}`}
                      className="absolute inset-x-4 bottom-3 translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center gap-1.5 rounded-full bg-[#3DDBB5] py-2 text-xs font-bold text-[#061920] shadow-lg"
                    >
                      <Calendar className="h-3.5 w-3.5" /> Quick Book Visit
                    </Link>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-[#445B63] dark:text-[#9CB8C0]">
                        {doc.title} • {doc.experienceYears} yrs exp.
                      </p>
                      <div className="mt-3 flex items-center gap-1.5 text-xs text-[#0F6E5A] dark:text-[#3DDBB5]">
                        <ShieldCheck className="h-4 w-4 shrink-0" />
                        <span className="truncate">
                          Accepts {doc.acceptedInsurance.slice(0, 2).join(", ")}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#0B3C49]/10 dark:border-white/10">
                      <div>
                        <span className="block text-[10px] uppercase text-[#445B63] dark:text-[#9CB8C0]">
                          Consultation
                        </span>
                        <span className="font-semibold text-sm text-[#0A1A1F] dark:text-white">
                          {formatCurrency(doc.consultationFee, region)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/doctors/${doc.id}`}
                          className="rounded-full border border-[#0B3C49]/20 dark:border-white/20 px-3.5 py-2 text-xs font-semibold hover:bg-[#0B3C49]/5"
                        >
                          Profile
                        </Link>
                        <Link
                          href={`/book?doctorId=${doc.id}`}
                          className="inline-flex items-center gap-1 rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-4 py-2 text-xs font-semibold text-white dark:text-[#061920]"
                        >
                          <Calendar className="h-3.5 w-3.5" /> Book
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
