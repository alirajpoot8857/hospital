import React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import { RevealText } from "@/components/ui/RevealText";
import { DoctorsDirectory } from "@/components/sections/DoctorsDirectory";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Find a Specialist Doctor",
  description:
    "Browse AuraCare Hospital physicians by department, availability, experience, and accepted insurance.",
};

export default async function DoctorsPage({
  searchParams,
}: {
  searchParams: Promise<{ department?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const [doctors, departments] = await Promise.all([
    prisma.doctor.findMany({
      include: { department: true },
      orderBy: [{ featured: "desc" }, { rating: "desc" }],
    }),
    prisma.department.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#24B391] dark:text-[#3DDBB5]">
            Medical Faculty Directory
          </span>
          <RevealText
            text="Physicians Who Listen First, Treat With Precision."
            as="h1"
            immediate
            className="mt-3 font-serif text-4xl sm:text-6xl font-semibold text-[#0A1A1F] dark:text-white"
          />
        </div>

        <DoctorsDirectory
          doctors={doctors.map((d) => ({
            id: d.id,
            name: d.name,
            title: d.title,
            specialty: d.specialty,
            departmentName: d.department.name,
            departmentSlug: d.department.slug,
            gender: d.gender,
            experienceYears: d.experienceYears,
            rating: d.rating,
            reviewCount: d.reviewCount,
            consultationFee: d.consultationFee,
            image: d.image,
            availableNow: d.availableNow,
            acceptedInsurance: safeJsonParse<string[]>(d.acceptedInsurance, []),
          }))}
          departments={departments.map((dep) => ({
            slug: dep.slug,
            name: dep.name,
          }))}
          initialDept={sp.department || "all"}
          initialQuery={sp.q || ""}
        />
      </div>
    </div>
  );
}
