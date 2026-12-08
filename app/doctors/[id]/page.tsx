import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Award,
  CalendarCheck,
  Clock,
  Languages,
  ShieldCheck,
  Star,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import { RevealText } from "@/components/ui/RevealText";
import { RegionalPrice } from "@/components/ui/RegionalPrice";

export const dynamic = "force-dynamic";

export default async function DoctorProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const doctor = await prisma.doctor.findUnique({
    where: { id },
    include: { department: true },
  });

  if (!doctor) notFound();

  const availability = safeJsonParse<{ days: string[]; slots: string[] }>(
    doctor.availability,
    { days: [], slots: [] }
  );
  const qualifications = safeJsonParse<string[]>(doctor.qualifications, []);
  const languages = safeJsonParse<string[]>(doctor.languages, []);
  const insuranceList = safeJsonParse<string[]>(doctor.acceptedInsurance, []);

  const physicianSchema = {
    "@context": "https://schema.org",
    "@type": "Physician",
    name: doctor.name,
    medicalSpecialty: doctor.specialty,
    worksFor: { "@type": "Hospital", name: "AuraCare Hospital" },
  };

  return (
    <div className="py-14 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(physicianSchema) }}
      />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/doctors"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B3C49] dark:text-[#3DDBB5] hover:underline mb-8"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Specialists
        </Link>

        <div className="rounded-4xl glass-card p-6 sm:p-10 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4">
            <div className="relative h-80 sm:h-96 overflow-hidden rounded-3xl">
              <Image
                src={doctor.image}
                alt={doctor.name}
                fill
                sizes="400px"
                className="object-cover object-top"
              />
            </div>
            <div className="mt-4 rounded-2xl bg-[#0B3C49] text-white p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#3DDBB5]">
                <span>Consultation Fee</span>
                <span>{doctor.experienceYears} Years Exp.</span>
              </div>
              <p className="font-serif text-3xl font-semibold">
                <RegionalPrice amountUSD={doctor.consultationFee} />
              </p>
              <Link
                href={`/book?doctorId=${doctor.id}`}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#3DDBB5] py-3 text-sm font-bold text-[#061920] hover:bg-[#7CEAD0]"
              >
                <CalendarCheck className="h-4 w-4" /> Book Appointment
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href={`/departments/${doctor.department.slug}`}
                  className="rounded-full bg-[#3DDBB5]/20 px-3.5 py-1 text-xs font-semibold text-[#0B3C49] dark:text-[#3DDBB5]"
                >
                  {doctor.department.name}
                </Link>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FF7A6B]/15 px-3 py-1 text-xs font-semibold text-[#E55A4B] dark:text-[#FF7A6B]">
                  <Star className="h-3.5 w-3.5 fill-current" />{" "}
                  {doctor.rating.toFixed(1)} ({doctor.reviewCount} patient reviews)
                </span>
              </div>
              <RevealText
                text={doctor.name}
                as="h1"
                immediate
                className="mt-3 font-serif text-4xl sm:text-5xl font-semibold text-[#0A1A1F] dark:text-white"
              />
              <p className="mt-1 text-lg font-medium text-[#24B391] dark:text-[#3DDBB5]">
                {doctor.title} — {doctor.specialty}
              </p>
            </div>

            <p className="text-base leading-relaxed text-[#445B63] dark:text-[#9CB8C0]">
              {doctor.bio}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white/60 dark:bg-[#061920]/60 p-5 border border-[#0B3C49]/10 dark:border-white/10">
                <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#0B3C49] dark:text-[#3DDBB5]">
                  <Award className="h-4 w-4" /> Qualifications
                </h2>
                <ul className="mt-3 space-y-1.5 text-sm">
                  {qualifications.map((q) => (
                    <li key={q}>• {q}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-white/60 dark:bg-[#061920]/60 p-5 border border-[#0B3C49]/10 dark:border-white/10">
                <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#0B3C49] dark:text-[#3DDBB5]">
                  <Languages className="h-4 w-4" /> Languages & Schedule
                </h2>
                <p className="mt-3 text-sm">
                  Spoken: {languages.join(", ")}
                </p>
                <p className="mt-1.5 text-sm">
                  Clinic Days: {availability.days.join(", ")}
                </p>
              </div>
            </div>

            {/* Available Time Slots */}
            <div>
              <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#0B3C49] dark:text-[#3DDBB5] mb-3">
                <Clock className="h-4 w-4" /> Typical Daily OPD Slots
              </h2>
              <div className="flex flex-wrap gap-2">
                {availability.slots.map((slot) => (
                  <Link
                    key={slot}
                    href={`/book?doctorId=${doctor.id}&slot=${encodeURIComponent(slot)}`}
                    className="rounded-full border border-[#0B3C49]/20 dark:border-[#3DDBB5]/30 px-4 py-2 text-xs font-semibold hover:bg-[#0B3C49] hover:text-white dark:hover:bg-[#3DDBB5] dark:hover:text-[#061920] transition-colors"
                  >
                    {slot}
                  </Link>
                ))}
              </div>
            </div>

            {/* Accepted Insurance */}
            <div>
              <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#0B3C49] dark:text-[#3DDBB5] mb-3">
                <ShieldCheck className="h-4 w-4" /> Accepted Insurance Panels
              </h2>
              <div className="flex flex-wrap gap-2">
                {insuranceList.map((ins) => (
                  <span
                    key={ins}
                    className="rounded-full bg-[#3DDBB5]/15 px-4 py-1.5 text-xs font-semibold text-[#0B3C49] dark:text-[#3DDBB5]"
                  >
                    {ins}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
