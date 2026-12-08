import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

const ProviderSchema = z.object({
  name: z.string().min(2),
  region: z.enum(["US", "UK"]).default("US"),
  type: z.enum(["Private Health", "Government Programs", "Corporate"]),
  description: z.string().min(5),
  coverageRate: z.coerce.number().int().min(10).max(100),
  cashlessAvailable: z.boolean().default(true),
  hotline: z.string().min(3),
  website: z.string().min(4),
  logo: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const region = searchParams.get("region");

  const providers = await prisma.insuranceProvider.findMany({
    where: {
      active: true,
      ...(region === "US" || region === "UK" ? { region } : {}),
    },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ providers });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = ProviderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid provider data" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const slug = `${d.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;
  const initials = d.name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  const fallbackLogo = `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="48" viewBox="0 0 128 48"><rect width="128" height="48" rx="12" fill="#0B3C49"/><text x="64" y="29" font-family="system-ui,sans-serif" font-size="14" font-weight="700" fill="#3DDBB5" text-anchor="middle">${initials}</text></svg>`
  )}`;

  const provider = await prisma.insuranceProvider.create({
    data: {
      slug,
      name: d.name,
      region: d.region,
      type: d.type,
      description: d.description,
      coverageRate: d.coverageRate,
      cashlessAvailable: d.cashlessAvailable,
      hotline: d.hotline,
      website: d.website,
      logo: d.logo || fallbackLogo,
      plans: JSON.stringify(["Standard Plan", "Executive Plus"]),
    },
  });

  return NextResponse.json({ provider }, { status: 201 });
}
