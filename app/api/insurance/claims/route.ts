import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { generateReferenceCode } from "@/lib/utils";

const CreateClaimSchema = z.object({
  providerId: z.string().min(1, "Select an insurance provider"),
  policyNumber: z.string().min(3, "Policy number is required"),
  treatmentTitle: z.string().min(3, "Treatment title is required"),
  serviceDate: z.string().min(8, "Service date is required"),
  amountClaimed: z.coerce.number().int().min(100, "Enter valid amount"),
  description: z.string().min(5, "Provide brief treatment details"),
  invoiceFile: z.string().optional(),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const user = session.user as { id: string; role?: string };

  const claims = await prisma.claim.findMany({
    where: user.role === "ADMIN" ? {} : { userId: user.id },
    include: { provider: true, user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ claims });
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const user = session.user as { id: string };

    const body = await req.json();
    const parsed = CreateClaimSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid claim payload" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const timeline = [
      {
        step: "Claim Submitted",
        date: new Date().toISOString().slice(0, 10),
        note: "Reimbursement claim & digital invoice received",
        completed: true,
      },
      {
        step: "Medical Audit",
        date: "In Queue",
        note: "AuraCare Insurance Desk review",
        completed: false,
      },
      {
        step: "Insurer Approval",
        date: "Pending",
        note: "Awaiting payout confirmation",
        completed: false,
      },
      {
        step: "Settled",
        date: "Pending",
        note: "Bank transfer / credit",
        completed: false,
      },
    ];

    const claim = await prisma.claim.create({
      data: {
        claimNumber: generateReferenceCode("CLM"),
        userId: user.id,
        providerId: d.providerId,
        policyNumber: d.policyNumber,
        treatmentTitle: d.treatmentTitle,
        serviceDate: d.serviceDate,
        amountClaimed: d.amountClaimed,
        invoiceFile: d.invoiceFile || null,
        description: d.description,
        status: "SUBMITTED",
        timeline: JSON.stringify(timeline),
      },
      include: { provider: true },
    });

    return NextResponse.json({ claim }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/insurance/claims]", error);
    return NextResponse.json(
      { error: "Failed to submit claim" },
      { status: 500 }
    );
  }
}
