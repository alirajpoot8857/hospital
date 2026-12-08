import React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import { InsuranceHubClient } from "@/components/sections/InsuranceHubClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Insurance & Direct Billing (US & UK)",
  description:
    "Verify US & UK health insurance eligibility, estimate co-pay in USD or GBP, browse accepted panels including UnitedHealthcare, Aetna, Medicare, Bupa, AXA Health, and NHS pathways.",
};

export default async function InsurancePage() {
  const [providers, departments] = await Promise.all([
    prisma.insuranceProvider.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
    }),
    prisma.department.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <InsuranceHubClient
      providers={providers.map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        region: p.region,
        type: p.type,
        logo: p.logo,
        description: p.description,
        coverageRate: p.coverageRate,
        cashlessAvailable: p.cashlessAvailable,
        hotline: p.hotline,
        plans: safeJsonParse<string[]>(p.plans, []),
      }))}
      departments={departments.map((d) => ({
        slug: d.slug,
        name: d.name,
      }))}
    />
  );
}
