import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import { RevealText } from "@/components/ui/RevealText";
import { Accordion } from "@/components/ui/Accordion";
import { RegionalPrice } from "@/components/ui/RegionalPrice";

export const dynamic = "force-dynamic";

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await prisma.service.findUnique({
    where: { slug },
    include: { department: true },
  });

  if (!service) notFound();

  const steps = safeJsonParse<{ title: string; desc: string }[]>(
    service.steps,
    []
  );
  const faqs = safeJsonParse<{ q: string; a: string }[]>(service.faqs, []);

  return (
    <div className="py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/services"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B3C49] dark:text-[#3DDBB5] hover:underline mb-8"
        >
          <ArrowLeft className="h-4 w-4" /> All Services
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-16">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-[#0B3C49]/10 dark:bg-[#3DDBB5]/15 px-3.5 py-1 text-xs font-semibold text-[#0B3C49] dark:text-[#3DDBB5]">
                {service.department.name} • {service.category}
              </span>
              {service.insuranceEligible && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#3DDBB5]/20 px-3.5 py-1 text-xs font-semibold text-[#0B3C49] dark:text-[#3DDBB5]">
                  <ShieldCheck className="h-3.5 w-3.5" /> Insurance Eligible
                </span>
              )}
            </div>

            <RevealText
              text={service.name}
              as="h1"
              immediate
              className="font-serif text-4xl sm:text-5xl font-semibold text-[#0A1A1F] dark:text-white"
            />
            <p className="text-base leading-relaxed text-[#445B63] dark:text-[#9CB8C0]">
              {service.description}
            </p>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="rounded-2xl glass-card p-4">
                <span className="text-xs uppercase text-[#445B63] dark:text-[#9CB8C0]">
                  Estimated Fee Range
                </span>
                <p className="mt-1 font-serif text-2xl font-semibold text-[#0B3C49] dark:text-[#3DDBB5]">
                  <RegionalPrice amountUSD={service.priceMin} /> –{" "}
                  <RegionalPrice amountUSD={service.priceMax} />
                </p>
              </div>
              <div className="rounded-2xl glass-card p-4">
                <span className="text-xs uppercase text-[#445B63] dark:text-[#9CB8C0]">
                  Typical Duration
                </span>
                <p className="mt-1 font-serif text-2xl font-semibold flex items-center gap-2">
                  <Clock className="h-5 w-5 text-[#3DDBB5]" />
                  {service.durationMins} mins
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={`/book?departmentId=${service.departmentId}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-6 py-3.5 text-sm font-semibold text-white dark:text-[#061920] shadow-lg"
              >
                <CalendarCheck className="h-4 w-4" /> Book Consultation
              </Link>
              <Link
                href="/insurance"
                className="inline-flex items-center gap-2 rounded-full border border-[#0B3C49]/20 dark:border-white/20 px-6 py-3.5 text-sm font-semibold"
              >
                <ShieldCheck className="h-4 w-4 text-[#3DDBB5]" /> Check Insurance Co-Pay
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative h-80 sm:h-96 overflow-hidden rounded-4xl shadow-2xl">
            <Image
              src={service.image}
              alt={service.name}
              fill
              sizes="500px"
              className="object-cover"
            />
          </div>
        </div>

        {/* Process Stepper */}
        <section className="mb-16">
          <h2 className="font-serif text-3xl font-semibold mb-8">
            Care Pathway & What to Expect
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {steps.map((st, idx) => (
              <div
                key={st.title}
                className="rounded-3xl glass-card p-6 relative overflow-hidden"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0B3C49] dark:bg-[#3DDBB5] text-sm font-bold text-white dark:text-[#061920]">
                  0{idx + 1}
                </span>
                <h3 className="mt-4 font-serif text-xl font-semibold">
                  {st.title}
                </h3>
                <p className="mt-2 text-sm text-[#445B63] dark:text-[#9CB8C0]">
                  {st.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {faqs.length > 0 && (
          <section className="max-w-3xl">
            <h2 className="font-serif text-3xl font-semibold mb-6">
              Common Patient Questions
            </h2>
            <Accordion items={faqs} />
          </section>
        )}
      </div>
    </div>
  );
}
