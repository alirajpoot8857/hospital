import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id: string }).id;
  const { id } = await params;

  const existing = await prisma.invoice.findUnique({ where: { id } });
  if (!existing || existing.userId !== userId) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  const body = await req.json().catch(() => ({}));
  const cardLast4 =
    typeof body.cardLast4 === "string" && body.cardLast4.length === 4
      ? body.cardLast4
      : "4242";

  const invoice = await prisma.invoice.update({
    where: { id },
    data: {
      status: "PAID",
      paymentMethod: `Stripe Test Card •••• ${cardLast4}`,
      paidAt: new Date(),
    },
  });

  return NextResponse.json({ invoice });
}
