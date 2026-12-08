import React, { Suspense } from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import { RevealText } from "@/components/ui/RevealText";
import { BookAppointmentWizard } from "@/components/sections/BookAppointmentWizard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book an Appointment",
  description:
    "Schedule your specialist consultation at AuraCare Hospital with live slot availability and insurance pre-authorization.",
};

export default async function BookPage() {
  const [departments, doctors, providers] = await Promise.all([
    prisma.department.findMany({ orderBy: { name: "asc" } }),
    prisma.doctor.findMany({ orderBy: { name: "asc" } }),
    prisma.insuranceProvider.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#24B391] dark:text-[#3DDBB5]">
            60-Second Smart Scheduling
          </span>
          <RevealText
            text="Book Your Specialist Visit"
            as="h1"
            immediate
            className="mt-3 font-serif text-4xl sm:text-6xl font-semibold text-[#0A1A1F] dark:text-white"
          />
          <p className="mt-3 text-sm sm:text-base text-[#445B63] dark:text-[#9CB8C0]">
            Real-time slot checking, optional cashless insurance pre-authorization, and instant PDF appointment slip.
          </p>
        </div>

        <Suspense fallback={<div className="text-center p-12">Loading booking wizard...</div>}>
          <BookAppointmentWizard
            departments={departments.map((d) => ({
              id: d.id,
              slug: d.slug,
              name: d.name,
              tagline: d.tagline,
            }))}
            doctors={doctors.map((doc) => ({
              id: doc.id,
              name: doc.name,
              title: doc.title,
              departmentId: doc.departmentId,
              consultationFee: doc.consultationFee,
              image: doc.image,
              slots: safeJsonParse<{ slots: string[] }>(doc.availability, {
                slots: ["09:30 AM", "11:00 AM", "02:30 PM", "04:30 PM"],
              }).slots,
              acceptedInsurance: safeJsonParse<string[]>(
                doc.acceptedInsurance,
                []
              ),
            }))}
            providers={providers.map((p) => ({
              id: p.id,
              name: p.name,
              region: p.region,
              type: p.type,
              coverageRate: p.coverageRate,
            }))}
          />
        </Suspense>
      </div>
    </div>
  );
}
