import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";

const ContactSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
  subject: z.string().min(2, "Subject is required"),
  message: z.string().min(4, "Message is required"),
  type: z
    .enum(["CONTACT", "AMBULANCE", "TELEMEDICINE", "NEWSLETTER"])
    .default("CONTACT"),
  metadata: z.record(z.any()).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = ContactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const { name, email, phone, subject, message, type, metadata } = parsed.data;

    const record = await prisma.message.create({
      data: {
        name,
        email,
        phone: phone || null,
        subject,
        message,
        type,
        metadata: metadata ? JSON.stringify(metadata) : null,
      },
    });

    await sendEmail({
      to: email,
      subject: `AuraCare Confirmation: ${subject}`,
      html: `<p>Dear ${name},</p><p>We have received your <strong>${type}</strong> request (${subject}). Our care desk will respond shortly.</p><p>US Care Line: +1 (800) 555-0199 | UK Care Line: +44 20 7946 0921</p>`,
    });

    return NextResponse.json({ ok: true, id: record.id }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/contact]", error);
    return NextResponse.json(
      { error: "Unable to process request" },
      { status: 500 }
    );
  }
}
