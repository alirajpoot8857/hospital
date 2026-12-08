import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

const DoctorSchema = z.object({
  name: z.string().min(2),
  title: z.string().min(2),
  specialty: z.string().min(2),
  departmentId: z.string().min(1),
  gender: z.string().min(1),
  experienceYears: z.coerce.number().int().min(1),
  consultationFee: z.coerce.number().int().min(50),
  bio: z.string().min(10),
  image: z.string().url().optional(),
  availableNow: z.boolean().default(true),
  featured: z.boolean().default(false),
});

export async function GET() {
  const doctors = await prisma.doctor.findMany({
    include: { department: true },
    orderBy: [{ featured: "desc" }, { rating: "desc" }],
  });
  return NextResponse.json({ doctors });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = DoctorSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid doctor data" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const doctor = await prisma.doctor.create({
    data: {
      name: d.name,
      title: d.title,
      specialty: d.specialty,
      departmentId: d.departmentId,
      gender: d.gender,
      experienceYears: d.experienceYears,
      consultationFee: d.consultationFee,
      bio: d.bio,
      image:
        d.image ||
        "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=800&q=80",
      availability: JSON.stringify({
        days: ["Mon", "Tue", "Thu", "Sat"],
        slots: ["09:00 AM", "11:00 AM", "02:00 PM", "04:00 PM"],
      }),
      qualifications: JSON.stringify(["MD", "FACP"]),
      languages: JSON.stringify(["English", "Spanish"]),
      acceptedInsurance: JSON.stringify([
        "UnitedHealthcare",
        "Aetna",
        "Bupa",
        "AXA Health",
      ]),
      availableNow: d.availableNow,
      featured: d.featured,
    },
    include: { department: true },
  });

  return NextResponse.json({ doctor }, { status: 201 });
}
