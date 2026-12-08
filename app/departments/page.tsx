import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { ArrowUpRight, MapPin, Phone, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import { RevealText } from "@/components/ui/RevealText";
import { TiltCard } from "@/components/ui/TiltCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Clinical Departments",
  description:
    "Explore AuraCare Hospital's 8 specialized centers of clinical excellence.",
};

export default async function DepartmentsPage() {
  const departments = await prisma.department.findMany({
    include: { _count: { select: { doctors: true, services: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-14">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#24B391] dark:text-[#3DDBB5]">
            Specialized Clinical Wings
          </span>
          <RevealText
            text="Departments Built Around Outcomes & Serenity."
            as="h1"
            immediate
            className="mt-3 font-serif text-4xl sm:text-6xl font-semibold text-[#0A1A1F] dark:text-white"
          />
          <p className="mt-4 text-base sm:text-lg text-[#445B63] dark:text-[#9CB8C0]">
            Each AuraCare department integrates senior sub-specialists, real-time diagnostics, and cashless insurance coordinators under one roof.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {departments.map((dept) => {
            const treatments = safeJsonParse<string[]>(dept.treatments, []);
            return (
              <TiltCard key={dept.id} cursorLabel="View">
                <Link
                  href={`/departments/${dept.slug}`}
                  className="group block overflow-hidden rounded-3xl glass-card shadow-md hover:shadow-2xl transition-all"
                >
                  <div className="relative h-64 w-full overflow-hidden">
                    <Image
                      src={dept.image}
                      alt={dept.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#061920]/90 via-[#0B3C49]/25 to-transparent" />
                    <div className="absolute bottom-5 left-6 right-6 text-white flex items-end justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-widest text-[#3DDBB5]">
                          {dept.location}
                        </p>
                        <h2 className="font-serif text-3xl font-semibold">
                          {dept.name}
                        </h2>
                      </div>
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 backdrop-blur-md group-hover:bg-[#3DDBB5] group-hover:text-[#061920] transition-colors">
                        <ArrowUpRight className="h-5 w-5" />
                      </span>
                    </div>
                  </div>

                  <div className="p-6 space-y-4">
                    <p className="text-sm text-[#445B63] dark:text-[#9CB8C0] leading-relaxed">
                      {dept.description}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {treatments.map((tr) => (
                        <span
                          key={tr}
                          className="rounded-full bg-[#0B3C49]/10 dark:bg-[#3DDBB5]/15 px-3 py-1 text-xs font-medium text-[#0B3C49] dark:text-[#3DDBB5]"
                        >
                          {tr}
                        </span>
                      ))}
                    </div>
                    <div className="pt-4 border-t border-[#0B3C49]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#445B63] dark:text-[#9CB8C0]">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-[#3DDBB5]" />
                        {dept._count.doctors} Specialists • Head: {dept.headDoctorName}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#3DDBB5]" />
                        <Phone className="h-3.5 w-3.5 text-[#3DDBB5]" /> {dept.phoneExt}
                      </span>
                    </div>
                  </div>
                </Link>
              </TiltCard>
            );
          })}
        </div>
      </div>
    </div>
  );
}
