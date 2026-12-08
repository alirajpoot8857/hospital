import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  MapPin,
  Phone,
  Star,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import { RevealText } from "@/components/ui/RevealText";
import { Accordion } from "@/components/ui/Accordion";
import { RegionalPrice } from "@/components/ui/RegionalPrice";

export const dynamic = "force-dynamic";

export default async function DepartmentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const dept = await prisma.department.findUnique({
    where: { slug },
    include: {
      doctors: { orderBy: { rating: "desc" } },
      services: { orderBy: { name: "asc" } },
    },
  });

  if (!dept) notFound();

  const treatments = safeJsonParse<string[]>(dept.treatments, []);
  const faqs = safeJsonParse<{ q: string; a: string }[]>(dept.faqs, []);

  return (
    <div className="py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/departments"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B3C49] dark:text-[#3DDBB5] hover:underline mb-8"
        >
          <ArrowLeft className="h-4 w-4" /> All Departments
        </Link>

        {/* Hero Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-16">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#3DDBB5]/20 px-4 py-1.5 text-xs font-semibold text-[#0B3C49] dark:text-[#3DDBB5]">
              <MapPin className="h-3.5 w-3.5" /> {dept.location} • {dept.phoneExt}
            </span>
            <RevealText
              text={dept.name}
              as="h1"
              immediate
              className="font-serif text-4xl sm:text-6xl font-semibold text-[#0A1A1F] dark:text-white"
            />
            <p className="text-lg font-medium text-[#24B391] dark:text-[#3DDBB5]">
              {dept.tagline}
            </p>
            <p className="text-base text-[#445B63] dark:text-[#9CB8C0] leading-relaxed">
              {dept.description}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={`/book?departmentId=${dept.id}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-6 py-3.5 text-sm font-semibold text-white dark:text-[#061920] shadow-lg"
              >
                <CalendarCheck className="h-4 w-4" />
                Book in {dept.name}
              </Link>
              <a
                href="/emergency"
                className="inline-flex items-center gap-2 rounded-full border border-[#0B3C49]/20 dark:border-white/20 px-5 py-3.5 text-sm font-semibold"
              >
                <Phone className="h-4 w-4 text-[#FF7A6B]" /> 24/7 Care Line
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 relative h-80 sm:h-[420px] overflow-hidden rounded-4xl shadow-2xl">
            <Image
              src={dept.image}
              alt={dept.name}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>

        {/* Key Treatments */}
        <section className="mb-16">
          <h2 className="font-serif text-3xl font-semibold mb-6">
            Core Procedures & Programs
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {treatments.map((tr) => (
              <div
                key={tr}
                className="rounded-3xl glass-card p-5 flex items-start gap-3"
              >
                <CheckCircle2 className="h-5 w-5 text-[#3DDBB5] shrink-0 mt-0.5" />
                <span className="text-sm font-semibold text-[#0A1A1F] dark:text-white">
                  {tr}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Department Specialists */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif text-3xl font-semibold">
              {dept.name} Specialists
            </h2>
            <Link
              href={`/doctors?department=${dept.slug}`}
              className="text-sm font-semibold text-[#24B391] dark:text-[#3DDBB5] hover:underline"
            >
              Filter in directory →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dept.doctors.map((doc) => (
              <div
                key={doc.id}
                className="rounded-3xl glass-card overflow-hidden flex flex-col justify-between shadow-sm"
              >
                <div className="relative h-64">
                  <Image
                    src={doc.image}
                    alt={doc.name}
                    fill
                    sizes="380px"
                    className="object-cover object-top"
                  />
                </div>
                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-xl font-semibold">
                      {doc.name}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-xs font-bold">
                      <Star className="h-3.5 w-3.5 fill-[#FF7A6B] text-[#FF7A6B]" />
                      {doc.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-xs text-[#445B63] dark:text-[#9CB8C0]">
                    {doc.title} • {doc.experienceYears} yrs exp.
                  </p>
                  <div className="pt-3 border-t border-[#0B3C49]/10 dark:border-white/10 flex items-center justify-between">
                    <span className="text-sm font-semibold">
                      <RegionalPrice amountUSD={doc.consultationFee} />
                    </span>
                    <div className="flex gap-2">
                      <Link
                        href={`/doctors/${doc.id}`}
                        className="rounded-full border border-[#0B3C49]/20 dark:border-white/20 px-3.5 py-1.5 text-xs font-semibold"
                      >
                        Profile
                      </Link>
                      <Link
                        href={`/book?doctorId=${doc.id}`}
                        className="rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-4 py-1.5 text-xs font-semibold text-white dark:text-[#061920]"
                      >
                        Book
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Department Services */}
        {dept.services.length > 0 && (
          <section className="mb-16">
            <h2 className="font-serif text-3xl font-semibold mb-6">
              Featured {dept.name} Services
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {dept.services.map((s) => (
                <Link
                  key={s.id}
                  href={`/services/${s.slug}`}
                  className="rounded-3xl glass-card p-6 hover:border-[#3DDBB5] transition-colors flex items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="font-serif text-xl font-semibold">{s.name}</h3>
                    <p className="mt-1 text-sm text-[#445B63] dark:text-[#9CB8C0]">
                      {s.shortDesc}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="block text-xs text-[#445B63] dark:text-[#9CB8C0]">
                      Starting from
                    </span>
                    <span className="font-semibold text-[#0B3C49] dark:text-[#3DDBB5]">
                      <RegionalPrice amountUSD={s.priceMin} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* FAQs */}
        {faqs.length > 0 && (
          <section className="max-w-3xl">
            <h2 className="font-serif text-3xl font-semibold mb-6">
              Frequently Asked Questions
            </h2>
            <Accordion items={faqs} />
          </section>
        )}
      </div>
    </div>
  );
}
