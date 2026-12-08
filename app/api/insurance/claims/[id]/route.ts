import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { safeJsonParse } from "@/lib/utils";

const ReviewClaimSchema = z.object({
  status: z.enum(["UNDER_REVIEW", "APPROVED", "PAID", "REJECTED"]),
  approvedAmount: z.coerce.number().int().min(0).optional(),
  adminNote: z.string().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { id } = await params;
  const existing = await prisma.claim.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Claim not found" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = ReviewClaimSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid review payload" }, { status: 400 });
  }

  const { status, approvedAmount, adminNote } = parsed.data;
  const today = new Date().toISOString().slice(0, 10);
  const timeline = safeJsonParse<
    { step: string; date: string; note: string; completed: boolean }[]
  >(existing.timeline, []);

  const updatedTimeline = timeline.map((t, idx) => {
    if (idx === 1 && ["UNDER_REVIEW", "APPROVED", "PAID", "REJECTED"].includes(status)) {
      return { ...t, date: today, completed: true };
    }
    if (idx === 2 && ["APPROVED", "PAID", "REJECTED"].includes(status)) {
      return {
        ...t,
        step: status === "REJECTED" ? "Rejected" : "Insurer Approval",
        date: today,
        note: adminNote || t.note,
        completed: true,
      };
    }
    if (idx === 3 && status === "PAID") {
      return { ...t, date: today, completed: true };
    }
    return t;
  });

  const claim = await prisma.claim.update({
    where: { id },
    data: {
      status,
      approvedAmount:
        approvedAmount ??
        (status === "APPROVED" || status === "PAID"
          ? existing.amountClaimed
          : 0),
      adminNote: adminNote ?? existing.adminNote,
      timeline: JSON.stringify(updatedTimeline),
    },
    include: { provider: true },
  });

  return NextResponse.json({ claim });
}
