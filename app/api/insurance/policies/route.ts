import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

const PolicySchema = z.object({
  providerId: z.string().min(1),
  policyNumber: z.string().min(4),
  memberId: z.string().min(3),
  holderName: z.string().min(2),
  planName: z.string().min(2),
  validUntil: z.string().min(4),
  coverageLimit: z.coerce.number().int().min(10000).default(1000000),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id: string }).id;
  const policies = await prisma.patientPolicy.findMany({
    where: { userId },
    include: { provider: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ policies });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id: string }).id;

  const body = await req.json();
  const parsed = PolicySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid policy" },
      { status: 400 }
    );
  }

  const policy = await prisma.patientPolicy.create({
    data: { ...parsed.data, userId },
    include: { provider: true },
  });

  return NextResponse.json({ policy }, { status: 201 });
}
