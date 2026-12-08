import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const CheckCoverageSchema = z.object({
  providerId: z.string().min(1, "Select an insurance provider"),
  memberId: z.string().min(3, "Enter a valid Member ID"),
  groupOrMembershipNumber: z
    .string()
    .min(3, "Enter a valid Group or Membership number"),
  departmentSlug: z.string().min(1, "Select a treatment or department"),
  region: z.enum(["US", "UK"]).default("US"),
});

/**
 * Mock US/UK insurance coverage adapter.
 * Structured as a standalone function so a live EDI 270/271 (US) or
 * Healthcode/Clearinghouse (UK) API can be swapped in later.
 */
function evaluateMockCoverage(params: {
  providerName: string;
  providerType: string;
  providerRegion: string;
  baseRate: number;
  cashlessAvailable: boolean;
  memberId: string;
  groupOrMembershipNumber: string;
  departmentName: string;
  departmentSlug: string;
  estimatedTreatmentCost: number;
  requestRegion: "US" | "UK";
}) {
  const normalizedMember = params.memberId.trim().toUpperCase();
  const normalizedGroup = params.groupOrMembershipNumber.trim().toUpperCase();
  const authLabel =
    params.requestRegion === "UK" ? "Pre-authorisation" : "Prior authorization";

  let status: "Covered" | "Partially Covered" | "Not Covered" = "Covered";
  let effectiveRate = params.baseRate;
  let notes = `${params.providerName} confirms active eligibility for ${params.departmentName} (${authLabel} available).`;

  if (
    normalizedMember.endsWith("00") ||
    normalizedGroup.endsWith("00") ||
    normalizedMember.includes("EXP")
  ) {
    status = "Not Covered";
    effectiveRate = 0;
    notes =
      "Policy appears inactive or out-of-network in mock verification. Contact your plan hotline or select Self-Pay.";
  } else if (
    params.departmentSlug === "dental" ||
    params.departmentSlug === "eye-care"
  ) {
    status = "Partially Covered";
    effectiveRate = Math.min(params.baseRate, 65);
    notes = `${params.departmentName} outpatient care is covered at ${effectiveRate}% under standard ${params.providerType} benefits.`;
  } else if (params.baseRate < 100) {
    status = "Partially Covered";
    notes = `Direct billing active at ${effectiveRate}% (${100 - effectiveRate}% patient co-pay / excess).`;
  } else {
    status = "Covered";
    notes =
      params.providerName.includes("NHS")
        ? "Eligible under NHS e-Referral pathway with valid GP referral (no insurer fee)."
        : `100% direct coverage verified under ${params.providerName}.`;
  }

  const insurerPays = Math.round(
    (params.estimatedTreatmentCost * effectiveRate) / 100
  );
  const estimatedCopay = Math.max(
    0,
    params.estimatedTreatmentCost - insurerPays
  );

  return {
    status,
    coverageRate: effectiveRate,
    cashlessEligible: status !== "Not Covered" && params.cashlessAvailable,
    estimatedCost: params.estimatedTreatmentCost,
    insurerPays,
    estimatedCopay,
    authTerm: authLabel,
    notes,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = CheckCoverageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const { providerId, memberId, groupOrMembershipNumber, departmentSlug, region } =
      parsed.data;

    const [provider, department] = await Promise.all([
      prisma.insuranceProvider.findUnique({ where: { id: providerId } }),
      prisma.department.findUnique({
        where: { slug: departmentSlug },
        include: { services: { take: 1 } },
      }),
    ]);

    if (!provider || !department) {
      return NextResponse.json(
        { error: "Provider or department not found" },
        { status: 404 }
      );
    }

    const sampleServicePrice = department.services[0]?.priceMin ?? 450;

    const result = evaluateMockCoverage({
      providerName: provider.name,
      providerType: provider.type,
      providerRegion: provider.region,
      baseRate: provider.coverageRate,
      cashlessAvailable: provider.cashlessAvailable,
      memberId,
      groupOrMembershipNumber,
      departmentName: department.name,
      departmentSlug: department.slug,
      estimatedTreatmentCost: sampleServicePrice,
      requestRegion: region,
    });

    return NextResponse.json({
      provider: {
        id: provider.id,
        name: provider.name,
        type: provider.type,
        region: provider.region,
      },
      department: { id: department.id, name: department.name },
      memberId,
      groupOrMembershipNumber,
      ...result,
    });
  } catch (error) {
    console.error("[POST /api/insurance/check-coverage]", error);
    return NextResponse.json(
      { error: "Coverage check failed" },
      { status: 500 }
    );
  }
}
