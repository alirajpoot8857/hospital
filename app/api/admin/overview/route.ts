import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const [
    appointments,
    doctors,
    departments,
    providers,
    preAuths,
    claims,
    posts,
    messages,
  ] = await Promise.all([
    prisma.appointment.findMany({
      include: { doctor: true, department: true, insuranceProvider: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.doctor.findMany({
      include: { department: true },
      orderBy: { name: "asc" },
    }),
    prisma.department.findMany({ orderBy: { name: "asc" } }),
    prisma.insuranceProvider.findMany({ orderBy: { name: "asc" } }),
    prisma.preAuthRequest.findMany({
      include: {
        provider: true,
        appointment: { include: { doctor: true, department: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.claim.findMany({
      include: { provider: true, user: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.blogPost.findMany({ orderBy: { publishedAt: "desc" } }),
    prisma.message.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return NextResponse.json({
    appointments,
    doctors,
    departments,
    providers,
    preAuths,
    claims,
    posts,
    messages,
  });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await req.json();
  if (body.action === "CREATE_BLOG") {
    const slug = `${String(body.title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;
    const post = await prisma.blogPost.create({
      data: {
        slug,
        title: body.title,
        excerpt: body.excerpt,
        content: body.content,
        category: body.category || "Wellness",
        authorName: body.authorName || "AuraCare Editorial",
        authorRole: "Medical Faculty",
        image:
          body.image ||
          "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1000&q=80",
        readTimeMins: 4,
        tags: JSON.stringify([body.category || "Health"]),
      },
    });
    return NextResponse.json({ post }, { status: 201 });
  }

  if (body.action === "CREATE_DEPARTMENT") {
    const slug = String(body.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    const dept = await prisma.department.create({
      data: {
        slug,
        name: body.name,
        tagline: body.tagline,
        description: body.description,
        image:
          "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1000&q=80",
        iconName: "HeartPulse",
        headDoctorName: body.headDoctorName || "AuraCare Specialist",
        location: body.location || "Wing A, Level 1",
        phoneExt: body.phoneExt || "Ext. 150",
        treatments: JSON.stringify(["Consultation", "Diagnostics"]),
        faqs: JSON.stringify([]),
      },
    });
    return NextResponse.json({ department: dept }, { status: 201 });
  }

  if (body.action === "MARK_MESSAGE") {
    const msg = await prisma.message.update({
      where: { id: body.id },
      data: { status: body.status || "RESOLVED" },
    });
    return NextResponse.json({ message: msg });
  }

  if (body.action === "DELETE_BLOG") {
    await prisma.blogPost.delete({ where: { id: body.id } });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
