import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

const ProfileSchema = z.object({
  name: z.string().min(2),
  phone: z.string().optional(),
  gender: z.string().optional(),
  age: z.coerce.number().int().min(0).max(120).optional(),
  bloodGroup: z.string().optional(),
  address: z.string().optional(),
  postalCode: z.string().optional(),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id: string }).id;
  const [user, prescriptions] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        gender: true,
        age: true,
        bloodGroup: true,
        address: true,
        postalCode: true,
      },
    }),
    prisma.prescription.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  return NextResponse.json({ user, prescriptions });
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id: string }).id;
  const body = await req.json();
  const parsed = ProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid profile data" }, { status: 400 });
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: parsed.data,
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      gender: true,
      age: true,
      bloodGroup: true,
      address: true,
      postalCode: true,
    },
  });

  return NextResponse.json({ user });
}
