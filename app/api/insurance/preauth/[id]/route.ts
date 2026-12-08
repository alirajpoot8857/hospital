import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

const PreAuthReviewSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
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
  const body = await req.json();
  const parsed = PreAuthReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid review payload" }, { status: 400 });
  }

  const preAuth = await prisma.preAuthRequest.update({
    where: { id },
    data: {
      status: parsed.data.status,
      approvedAmount: parsed.data.approvedAmount ?? 0,
      adminNote: parsed.data.adminNote || null,
      reviewedAt: new Date(),
    },
  });

  await prisma.appointment.update({
    where: { id: preAuth.appointmentId },
    data: {
      preAuthStatus: parsed.data.status,
      status: parsed.data.status === "APPROVED" ? "CONFIRMED" : "PENDING",
    },
  });

  return NextResponse.json({ preAuth });
}
