import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { generateReferenceCode } from "@/lib/utils";
import { sendEmail } from "@/lib/email";
import { validatePostalCode, type RegionCode } from "@/lib/region";

const CreateAppointmentSchema = z
  .object({
    region: z.enum(["US", "UK"]).default("US"),
    branchName: z.string().min(2, "Please select a campus branch"),
    departmentId: z.string().min(1, "Department is required"),
    doctorId: z.string().min(1, "Doctor is required"),
    date: z.string().min(8, "Date is required"),
    timeSlot: z.string().min(3, "Time slot is required"),
    patientName: z.string().min(2, "Patient name is required"),
    patientPhone: z.string().min(7, "Phone number is required"),
    patientEmail: z.string().email("Valid email is required"),
    patientAge: z.coerce.number().int().min(0).max(120),
    patientGender: z.string().min(1, "Gender is required"),
    idType: z.enum(["Passport", "Driver's License", "National ID"]),
    idNumber: z.string().min(4, "Photo ID number is required"),
    postalCode: z.string().min(3, "ZIP / Postcode is required"),
    reason: z.string().min(3, "Reason for visit is required"),
    privacyConsent: z.literal(true, {
      errorMap: () => ({ message: "Please accept the privacy notice to proceed" }),
    }),
    paymentType: z.enum(["SELF_PAY", "INSURANCE"]),
    insuranceProviderId: z.string().optional(),
    policyNumber: z.string().optional(),
    memberId: z.string().optional(),
    insuranceCardImage: z.string().optional(),
    insuranceCardBack: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (!validatePostalCode(data.postalCode, data.region as RegionCode)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          data.region === "US"
            ? "Enter a valid US ZIP code (e.g. 10065)"
            : "Enter a valid UK postcode (e.g. SW3 6NP)",
        path: ["postalCode"],
      });
    }
    if (data.paymentType === "INSURANCE") {
      if (!data.insuranceProviderId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Please select an insurance provider",
          path: ["insuranceProviderId"],
        });
      }
      if (!data.policyNumber || data.policyNumber.trim().length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message:
            data.region === "US"
              ? "Valid group / policy number is required"
              : "Valid membership number is required",
          path: ["policyNumber"],
        });
      }
      if (!data.memberId || data.memberId.trim().length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Member ID is required",
          path: ["memberId"],
        });
      }
    }
  });

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const doctorId = searchParams.get("doctorId");
    const date = searchParams.get("date");

    if (doctorId && date) {
      const taken = await prisma.appointment.findMany({
        where: {
          doctorId,
          date,
          status: { not: "CANCELLED" },
        },
        select: { timeSlot: true },
      });
      return NextResponse.json({
        bookedSlots: taken.map((t) => t.timeSlot),
      });
    }

    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user as { id: string; role?: string };
    const where = user.role === "ADMIN" ? {} : { userId: user.id };

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        doctor: true,
        department: true,
        insuranceProvider: true,
        preAuthRequest: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ appointments });
  } catch (error) {
    console.error("[GET /api/appointments]", error);
    return NextResponse.json(
      { error: "Failed to load appointments" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = CreateAppointmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid booking payload" },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const existingSlot = await prisma.appointment.findFirst({
      where: {
        doctorId: data.doctorId,
        date: data.date,
        timeSlot: data.timeSlot,
        status: { not: "CANCELLED" },
      },
    });

    if (existingSlot) {
      return NextResponse.json(
        { error: "This time slot was just booked. Please choose another slot." },
        { status: 409 }
      );
    }

    const [doctor, department] = await Promise.all([
      prisma.doctor.findUnique({ where: { id: data.doctorId } }),
      prisma.department.findUnique({ where: { id: data.departmentId } }),
    ]);

    if (!doctor || !department) {
      return NextResponse.json(
        { error: "Selected doctor or department not found" },
        { status: 404 }
      );
    }

    const session = await getServerSession(authOptions);
    const sessionUserId = (session?.user as { id?: string } | undefined)?.id ?? null;

    let provider = null;
    if (data.paymentType === "INSURANCE" && data.insuranceProviderId) {
      provider = await prisma.insuranceProvider.findUnique({
        where: { id: data.insuranceProviderId },
      });
    }

    const referenceCode = generateReferenceCode("AC");
    const preAuthStatus =
      data.paymentType === "INSURANCE" ? "PENDING" : "NONE";

    const appointment = await prisma.appointment.create({
      data: {
        referenceCode,
        userId: sessionUserId,
        doctorId: doctor.id,
        departmentId: department.id,
        branchName: data.branchName,
        patientName: data.patientName,
        patientPhone: data.patientPhone,
        patientEmail: data.patientEmail,
        patientAge: data.patientAge,
        patientGender: data.patientGender,
        idType: data.idType,
        idNumber: data.idNumber,
        postalCode: data.postalCode,
        reason: data.reason,
        date: data.date,
        timeSlot: data.timeSlot,
        status: data.paymentType === "INSURANCE" ? "PENDING" : "CONFIRMED",
        paymentType: data.paymentType,
        insuranceProviderId: provider?.id ?? null,
        policyNumber: data.policyNumber ?? null,
        memberId: data.memberId ?? null,
        insuranceCardImage: data.insuranceCardImage ?? null,
        insuranceCardBack: data.insuranceCardBack ?? null,
        preAuthStatus,
        consultationFee: doctor.consultationFee,
        privacyConsent: data.privacyConsent,
      },
      include: {
        doctor: true,
        department: true,
        insuranceProvider: true,
      },
    });

    if (data.paymentType === "INSURANCE" && provider) {
      await prisma.preAuthRequest.create({
        data: {
          appointmentId: appointment.id,
          providerId: provider.id,
          userId: sessionUserId,
          policyNumber: data.policyNumber || "",
          memberId: data.memberId || "",
          estimatedCost: doctor.consultationFee,
          status: "PENDING",
          adminNote: `Submitted during online booking (${data.region}).`,
        },
      });
    }

    if (sessionUserId) {
      const covered =
        provider && data.paymentType === "INSURANCE"
          ? Math.round((doctor.consultationFee * provider.coverageRate) / 100)
          : 0;
      await prisma.invoice.create({
        data: {
          invoiceNumber: generateReferenceCode("INV"),
          userId: sessionUserId,
          appointmentId: appointment.id,
          title: `${department.name} Consultation — ${doctor.name}`,
          amount: doctor.consultationFee,
          insuranceCovered: covered,
          patientPayable: Math.max(0, doctor.consultationFee - covered),
          status:
            data.paymentType === "INSURANCE" ? "INSURANCE_CLAIMED" : "PENDING",
          items: JSON.stringify([
            {
              label: `${doctor.name} Consultation`,
              qty: 1,
              price: doctor.consultationFee,
            },
          ]),
        },
      });
    }

    const authLabel =
      data.region === "UK" ? "Pre-authorisation" : "Prior authorization";

    await sendEmail({
      to: data.patientEmail,
      subject: `AuraCare Appointment ${referenceCode} — ${doctor.name}`,
      html: `
        <h2>Appointment Confirmed (${referenceCode})</h2>
        <p>Dear ${data.patientName},</p>
        <p>Your appointment with <strong>${doctor.name}</strong> (${department.name}) at <strong>${data.branchName}</strong> is scheduled for <strong>${data.date} at ${data.timeSlot}</strong>.</p>
        <p>Payment Mode: ${data.paymentType}${provider ? ` (${provider.name} — ${authLabel}: ${preAuthStatus})` : ""}</p>
      `,
    });

    return NextResponse.json({ appointment }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/appointments]", error);
    return NextResponse.json(
      { error: "Unable to complete booking" },
      { status: 500 }
    );
  }
}
