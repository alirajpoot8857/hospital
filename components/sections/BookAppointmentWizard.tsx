"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  FileDown,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { downloadAppointmentSlipPDF } from "@/lib/pdf";
import { useApp } from "@/hooks/useAppContext";
import { formatRegionalDate, validatePostalCode } from "@/lib/region";
import { AuraSelect } from "@/components/ui/AuraSelect";
import { CustomDatePicker } from "@/components/ui/CustomDatePicker";

export interface BookDept {
  id: string;
  slug: string;
  name: string;
  tagline: string;
}

export interface BookDoctor {
  id: string;
  name: string;
  title: string;
  departmentId: string;
  consultationFee: number;
  image: string;
  slots: string[];
  acceptedInsurance: string[];
}

export interface BookProvider {
  id: string;
  name: string;
  region: string;
  type: string;
  coverageRate: number;
}

const STEPS = [
  "Branch & Dept",
  "Doctor",
  "Date & Time",
  "Patient Info",
  "Payment",
  "Review",
];

export function BookAppointmentWizard({
  departments,
  doctors,
  providers,
}: {
  departments: BookDept[];
  doctors: BookDoctor[];
  providers: BookProvider[];
}) {
  const sp = useSearchParams();
  const { data: session } = useSession();
  const { region, regionConfig } = useApp();

  const initialDoctorId = sp.get("doctorId") || "";
  const preDoctor = doctors.find((d) => d.id === initialDoctorId);
  const initialDeptId =
    sp.get("departmentId") || preDoctor?.departmentId || departments[0]?.id || "";
  const initialSlot = sp.get("slot") || "";

  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const [step, setStep] = useState(preDoctor ? 2 : 0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [showAllInsurers, setShowAllInsurers] = useState(false);

  const [confirmedAppt, setConfirmedAppt] = useState<{
    referenceCode: string;
    patientName: string;
    patientEmail: string;
    patientPhone: string;
    branchName?: string | null;
    date: string;
    timeSlot: string;
    paymentType: string;
    preAuthStatus: string;
    consultationFee: number;
    policyNumber?: string | null;
    doctor: { name: string };
    department: { name: string };
    insuranceProvider?: { name: string } | null;
  } | null>(null);

  const BookingFormSchema = useMemo(
    () =>
      z
        .object({
          branchName: z.string().min(2, "Please select a campus branch"),
          departmentId: z.string().min(1, "Please select a department"),
          doctorId: z.string().min(1, "Please select a doctor"),
          date: z.string().min(8, "Please select an appointment date"),
          timeSlot: z.string().min(3, "Please pick a time slot"),
          patientName: z.string().min(2, "Full name is required"),
          patientPhone: z.string().min(7, "Valid phone number is required"),
          patientEmail: z.string().email("Valid email address is required"),
          patientAge: z.coerce.number().int().min(0).max(120),
          patientGender: z.string().min(1, "Select gender"),
          idType: z.enum(["Passport", "Driver's License", "National ID"]),
          idNumber: z.string().min(4, "Enter a valid Photo ID number"),
          postalCode: z
            .string()
            .min(3, `${regionConfig.postalLabel} is required`)
            .refine((val) => validatePostalCode(val, region), {
              message:
                region === "US"
                  ? "Enter a valid 5-digit US ZIP code (e.g. 10065)"
                  : "Enter a valid UK postcode (e.g. SW3 6NP)",
            }),
          reason: z.string().min(3, "Please describe reason for visit"),
          privacyConsent: z.literal(true, {
            errorMap: () => ({
              message: "Please consent to the privacy notice to continue",
            }),
          }),
          paymentType: z.enum(["SELF_PAY", "INSURANCE"]),
          insuranceProviderId: z.string().optional(),
          policyNumber: z.string().optional(),
          memberId: z.string().optional(),
          insuranceCardImage: z.string().optional(),
          insuranceCardBack: z.string().optional(),
        })
        .superRefine((val, ctx) => {
          if (val.paymentType === "INSURANCE") {
            if (!val.insuranceProviderId) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Select your insurance provider",
                path: ["insuranceProviderId"],
              });
            }
            if (!val.policyNumber || val.policyNumber.trim().length < 3) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message:
                  region === "US"
                    ? "Enter a valid Group / Policy number"
                    : "Enter a valid Membership number",
                path: ["policyNumber"],
              });
            }
            if (!val.memberId || val.memberId.trim().length < 3) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Enter your Member ID",
                path: ["memberId"],
              });
            }
            if (!val.insuranceCardImage) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Please upload the front of your insurance card",
                path: ["insuranceCardImage"],
              });
            }
          }
        }),
    [region, regionConfig.postalLabel]
  );

  type BookingValues = z.infer<typeof BookingFormSchema>;

  const form = useForm<BookingValues>({
    resolver: zodResolver(BookingFormSchema) as never,
    defaultValues: {
      branchName: regionConfig.branches[0].name,
      departmentId: initialDeptId,
      doctorId: preDoctor?.id || "",
      date: tomorrow,
      timeSlot: initialSlot,
      patientName: session?.user?.name || "",
      patientEmail: session?.user?.email || "",
      patientPhone: "",
      patientAge: 32,
      patientGender: "Female",
      idType: "Passport",
      idNumber: "",
      postalCode: "",
      reason: "",
      privacyConsent: true as never,
      paymentType: "SELF_PAY",
      insuranceProviderId: "",
      policyNumber: "",
      memberId: "",
      insuranceCardImage: "",
      insuranceCardBack: "",
    },
  });

  useEffect(() => {
    form.setValue("branchName", regionConfig.branches[0].name);
  }, [regionConfig.branches, form]);

  const watchedBranch = form.watch("branchName");
  const watchedDeptId = form.watch("departmentId");
  const watchedDoctorId = form.watch("doctorId");
  const watchedDate = form.watch("date");
  const watchedSlot = form.watch("timeSlot");
  const watchedPayment = form.watch("paymentType");
  const watchedProviderId = form.watch("insuranceProviderId");
  const watchedCardFront = form.watch("insuranceCardImage");
  const watchedCardBack = form.watch("insuranceCardBack");

  useEffect(() => {
    if (session?.user?.name && !form.getValues("patientName")) {
      form.setValue("patientName", session.user.name);
    }
    if (session?.user?.email && !form.getValues("patientEmail")) {
      form.setValue("patientEmail", session.user.email);
    }
  }, [session, form]);

  const visibleProviders = useMemo(
    () =>
      showAllInsurers
        ? providers
        : providers.filter((p) => p.region === region),
    [providers, region, showAllInsurers]
  );

  const deptDoctors = useMemo(
    () => doctors.filter((d) => d.departmentId === watchedDeptId),
    [doctors, watchedDeptId]
  );

  const selectedDoctor = doctors.find((d) => d.id === watchedDoctorId);
  const selectedDept = departments.find((d) => d.id === watchedDeptId);
  const selectedProvider = providers.find((p) => p.id === watchedProviderId);

  useEffect(() => {
    if (!watchedDoctorId || !watchedDate) return;
    setLoadingSlots(true);
    fetch(
      `/api/appointments?doctorId=${encodeURIComponent(
        watchedDoctorId
      )}&date=${encodeURIComponent(watchedDate)}`
    )
      .then((r) => r.json())
      .then((d) => setBookedSlots(d.bookedSlots || []))
      .catch(() => setBookedSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [watchedDoctorId, watchedDate]);

  const handleCardUpload = (
    field: "insuranceCardImage" | "insuranceCardBack",
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload a valid PNG/JPG/WebP image.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be under 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        form.setValue(field, reader.result, { shouldValidate: true });
      }
    };
    reader.readAsDataURL(file);
  };

  const nextStep = async () => {
    const stepFields: (keyof BookingValues)[][] = [
      ["branchName", "departmentId"],
      ["doctorId"],
      ["date", "timeSlot"],
      [
        "patientName",
        "patientPhone",
        "patientEmail",
        "patientAge",
        "patientGender",
        "idType",
        "idNumber",
        "postalCode",
        "reason",
        "privacyConsent",
      ],
      [
        "paymentType",
        "insuranceProviderId",
        "policyNumber",
        "memberId",
        "insuranceCardImage",
      ],
      [],
    ];
    const valid = await form.trigger(stepFields[step]);
    if (valid) {
      setDirection(1);
      setStep((s) => Math.min(STEPS.length - 1, s + 1));
    }
  };

  const onSubmit = async (values: BookingValues) => {
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, region }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not complete booking");
        return;
      }

      setConfirmedAppt(data.appointment);
      toast.success("Appointment booked! Confirmation slip ready.");
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#0B3C49", "#3DDBB5", "#FF7A6B"],
      });
    } catch {
      toast.error("Network error while booking appointment.");
    }
  };

  if (confirmedAppt) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-auto max-w-2xl rounded-4xl glass-card p-8 sm:p-12 shadow-2xl text-center space-y-6"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#3DDBB5]/20 text-[#24B391]">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <div>
          <span className="rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-4 py-1 text-xs font-bold text-white dark:text-[#061920]">
            REF: {confirmedAppt.referenceCode}
          </span>
          <h2 className="mt-4 font-serif text-3xl sm:text-4xl font-semibold">
            You’re Confirmed!
          </h2>
          <p className="mt-2 text-sm text-[#445B63] dark:text-[#9CB8C0]">
            A confirmation email has been sent to{" "}
            <strong>{confirmedAppt.patientEmail}</strong>.
          </p>
        </div>

        <div className="rounded-3xl bg-white/70 dark:bg-[#061920]/70 p-6 text-left space-y-2.5 text-sm border border-[#0B3C49]/10 dark:border-white/10">
          <div className="flex justify-between">
            <span className="text-[#445B63] dark:text-[#9CB8C0]">Campus</span>
            <strong>{confirmedAppt.branchName || watchedBranch}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-[#445B63] dark:text-[#9CB8C0]">Specialist</span>
            <strong>{confirmedAppt.doctor.name}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-[#445B63] dark:text-[#9CB8C0]">Department</span>
            <strong>{confirmedAppt.department.name}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-[#445B63] dark:text-[#9CB8C0]">Date & Time</span>
            <strong>
              {formatRegionalDate(confirmedAppt.date, region)} at{" "}
              {confirmedAppt.timeSlot}
            </strong>
          </div>
          <div className="flex justify-between">
            <span className="text-[#445B63] dark:text-[#9CB8C0]">Payment Mode</span>
            <strong>
              {confirmedAppt.paymentType === "INSURANCE"
                ? `Insurance (${confirmedAppt.insuranceProvider?.name || ""})`
                : "Self-Pay"}
            </strong>
          </div>
          {confirmedAppt.paymentType === "INSURANCE" && (
            <div className="flex justify-between items-center pt-2 border-t border-[#0B3C49]/10 dark:border-white/10">
              <span className="text-[#445B63] dark:text-[#9CB8C0]">
                {regionConfig.authTerm} Status
              </span>
              <span className="rounded-full bg-[#FF7A6B]/20 px-3 py-1 text-xs font-bold text-[#E55A4B] dark:text-[#FF7A6B]">
                {confirmedAppt.preAuthStatus}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() =>
              downloadAppointmentSlipPDF({
                referenceCode: confirmedAppt.referenceCode,
                patientName: confirmedAppt.patientName,
                patientEmail: confirmedAppt.patientEmail,
                patientPhone: confirmedAppt.patientPhone,
                branchName: confirmedAppt.branchName || watchedBranch,
                departmentName: confirmedAppt.department.name,
                doctorName: confirmedAppt.doctor.name,
                date: confirmedAppt.date,
                timeSlot: confirmedAppt.timeSlot,
                paymentType: confirmedAppt.paymentType,
                preAuthStatus: confirmedAppt.preAuthStatus,
                insuranceProvider: confirmedAppt.insuranceProvider?.name,
                policyNumber: confirmedAppt.policyNumber || undefined,
                consultationFee: confirmedAppt.consultationFee,
                region,
              })
            }
            className="inline-flex items-center gap-2 rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-6 py-3.5 text-sm font-bold text-white dark:text-[#061920]"
          >
            <FileDown className="h-4 w-4" /> Download Appointment Slip (PDF)
          </button>

          <Link
            href="/portal"
            className="inline-flex items-center gap-2 rounded-full border border-[#0B3C49]/20 dark:border-white/20 px-6 py-3.5 text-sm font-semibold"
          >
            View in Patient Portal →
          </Link>
        </div>
      </motion.div>
    );
  }

  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Progress Header */}
      <div className="rounded-3xl glass-card p-6 space-y-4">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="uppercase tracking-widest text-[#24B391] dark:text-[#3DDBB5]">
            Step {step + 1} of {STEPS.length}: {STEPS[step]} ({region})
          </span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#0B3C49]/10 dark:bg-white/10">
          <motion.div
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-[#0B3C49] via-[#3DDBB5] to-[#FF7A6B]"
          />
        </div>
        <div className="hidden sm:grid grid-cols-6 gap-2 text-[11px] font-medium">
          {STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                if (idx < step) {
                  setDirection(-1);
                  setStep(idx);
                }
              }}
              className={`text-left truncate ${
                idx === step
                  ? "font-bold text-[#0B3C49] dark:text-[#3DDBB5]"
                  : idx < step
                    ? "text-[#24B391] cursor-pointer"
                    : "text-[#445B63]/60 dark:text-white/40 cursor-default"
              }`}
            >
              {idx + 1}. {label}
            </button>
          ))}
        </div>
      </div>

      {/* Form Card */}
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="rounded-4xl glass-card p-6 sm:p-10 shadow-xl"
      >
        <AnimatePresence mode="wait" custom={direction}>
          {/* STEP 1: BRANCH & DEPARTMENT */}
          {step === 0 && (
            <motion.div
              key="step0"
              custom={direction}
              initial={{ opacity: 0, x: direction * 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -24 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="space-y-6"
            >
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold flex items-center gap-2">
                  <Building2 className="h-6 w-6 text-[#3DDBB5]" />
                  Select {region} Campus Branch
                </h2>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {regionConfig.branches.map((b) => {
                    const selected = watchedBranch === b.name;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() =>
                          form.setValue("branchName", b.name, {
                            shouldValidate: true,
                          })
                        }
                        className={`rounded-2xl p-4 text-left border transition-all ${
                          selected
                            ? "bg-[#0B3C49] text-white border-[#3DDBB5] shadow-md"
                            : "bg-white/70 dark:bg-[#061920]/70 border-[#0B3C49]/10 dark:border-white/10"
                        }`}
                      >
                        <p className="font-serif text-lg font-semibold">{b.name}</p>
                        <p className="text-xs opacity-80 mt-0.5">{b.address}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold">
                  Choose a Clinical Department
                </h2>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {departments.map((d) => {
                    const selected = watchedDeptId === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          form.setValue("departmentId", d.id, {
                            shouldValidate: true,
                          });
                          form.setValue("doctorId", "");
                          form.setValue("timeSlot", "");
                        }}
                        className={`rounded-2xl p-5 text-left border transition-all ${
                          selected
                            ? "bg-[#0B3C49] text-white border-[#3DDBB5] shadow-lg"
                            : "bg-white/70 dark:bg-[#061920]/70 border-[#0B3C49]/10 dark:border-white/10 hover:border-[#3DDBB5]"
                        }`}
                      >
                        <p className="font-serif text-xl font-semibold">{d.name}</p>
                        <p
                          className={`mt-1 text-xs ${
                            selected
                              ? "text-white/75"
                              : "text-[#445B63] dark:text-[#9CB8C0]"
                          }`}
                        >
                          {d.tagline}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 2: DOCTOR */}
          {step === 1 && (
            <motion.div
              key="step1"
              custom={direction}
              initial={{ opacity: 0, x: direction * 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -24 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="space-y-5"
            >
              <h2 className="font-serif text-3xl font-semibold">
                Select Your Specialist in {selectedDept?.name}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {deptDoctors.map((doc) => {
                  const selected = watchedDoctorId === doc.id;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => {
                        form.setValue("doctorId", doc.id, { shouldValidate: true });
                        form.setValue("timeSlot", "");
                      }}
                      className={`flex items-center gap-4 rounded-3xl p-4 text-left border transition-all ${
                        selected
                          ? "bg-[#0B3C49] text-white border-[#3DDBB5] shadow-lg"
                          : "bg-white/70 dark:bg-[#061920]/70 border-[#0B3C49]/10 dark:border-white/10 hover:border-[#3DDBB5]"
                      }`}
                    >
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl">
                        <Image
                          src={doc.image}
                          alt={doc.name}
                          fill
                          sizes="80px"
                          className="object-cover object-top"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-serif text-lg font-semibold truncate">
                          {doc.name}
                        </p>
                        <p
                          className={`text-xs truncate ${
                            selected ? "text-white/80" : "text-[#445B63] dark:text-[#9CB8C0]"
                          }`}
                        >
                          {doc.title}
                        </p>
                        <p className="mt-1.5 text-xs font-bold text-[#3DDBB5]">
                          {formatCurrency(doc.consultationFee, region)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
              {form.formState.errors.doctorId && (
                <p className="text-xs text-[#E55A4B]">
                  {form.formState.errors.doctorId.message}
                </p>
              )}
            </motion.div>
          )}

          {/* STEP 3: DATE & SLOT */}
          {step === 2 && (
            <motion.div
              key="step2"
              custom={direction}
              initial={{ opacity: 0, x: direction * 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -24 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="space-y-6"
            >
              <h2 className="font-serif text-3xl font-semibold">
                Pick Date & Available Time Slot
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="flex items-center gap-2 text-xs font-bold uppercase mb-2">
                    <Calendar className="h-4 w-4 text-[#3DDBB5]" /> Appointment Date ({regionConfig.dateFormatLabel})
                  </label>
                  <CustomDatePicker
                    value={watchedDate}
                    minDate={new Date().toISOString().slice(0, 10)}
                    region={region}
                    onChange={(val) =>
                      form.setValue("date", val, { shouldValidate: true })
                    }
                  />
                  {form.formState.errors.date && (
                    <p className="mt-1 text-xs text-[#E55A4B]">
                      {form.formState.errors.date.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="flex items-center gap-2 text-xs font-bold uppercase mb-2">
                    <Clock className="h-4 w-4 text-[#3DDBB5]" />{" "}
                    {loadingSlots ? "Checking live slots..." : "Select Time Slot"}
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(selectedDoctor?.slots || [
                      "09:30 AM",
                      "11:00 AM",
                      "02:00 PM",
                      "04:30 PM",
                    ]).map((slot) => {
                      const isBooked = bookedSlots.includes(slot);
                      const isSelected = watchedSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isBooked}
                          onClick={() =>
                            form.setValue("timeSlot", slot, { shouldValidate: true })
                          }
                          className={`rounded-2xl px-3 py-3 text-xs font-semibold border transition-all ${
                            isBooked
                              ? "opacity-40 line-through bg-gray-200 dark:bg-white/5 cursor-not-allowed"
                              : isSelected
                                ? "bg-[#0B3C49] text-white border-[#3DDBB5] dark:bg-[#3DDBB5] dark:text-[#061920]"
                                : "bg-white/80 dark:bg-[#061920] border-[#0B3C49]/15 dark:border-white/15 hover:border-[#3DDBB5]"
                          }`}
                        >
                          {slot} {isBooked ? "(Booked)" : ""}
                        </button>
                      );
                    })}
                  </div>
                  {form.formState.errors.timeSlot && (
                    <p className="mt-1.5 text-xs text-[#E55A4B]">
                      {form.formState.errors.timeSlot.message}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 4: PATIENT DETAILS */}
          {step === 3 && (
            <motion.div
              key="step3"
              custom={direction}
              initial={{ opacity: 0, x: direction * 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -24 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="space-y-4"
            >
              <h2 className="font-serif text-3xl font-semibold">
                Patient Details & Identification
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase mb-1">
                    Patient Name
                  </label>
                  <input
                    {...form.register("patientName")}
                    placeholder="Full Name"
                    className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                  />
                  {form.formState.errors.patientName && (
                    <p className="mt-1 text-xs text-[#E55A4B]">
                      {form.formState.errors.patientName.message}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase mb-1">
                    Phone Number
                  </label>
                  <input
                    {...form.register("patientPhone")}
                    placeholder={regionConfig.phonePlaceholder}
                    className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                  />
                  {form.formState.errors.patientPhone && (
                    <p className="mt-1 text-xs text-[#E55A4B]">
                      {form.formState.errors.patientPhone.message}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    {...form.register("patientEmail")}
                    placeholder="patient@example.com"
                    className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                  />
                  {form.formState.errors.patientEmail && (
                    <p className="mt-1 text-xs text-[#E55A4B]">
                      {form.formState.errors.patientEmail.message}
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase mb-1">
                      Age
                    </label>
                    <input
                      type="number"
                      {...form.register("patientAge")}
                      className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase mb-1">
                      Gender
                    </label>
                    <AuraSelect
                      ariaLabel="Patient gender"
                      value={form.watch("patientGender")}
                      onChange={(val) =>
                        form.setValue("patientGender", val, {
                          shouldValidate: true,
                        })
                      }
                      options={[
                        { value: "Female", label: "Female" },
                        { value: "Male", label: "Male" },
                        { value: "Other", label: "Other" },
                      ]}
                    />
                  </div>
                </div>

                {/* Photo ID Type & Number + Regional ZIP / Postcode */}
                <div>
                  <label className="block text-xs font-semibold uppercase mb-1">
                    Photo ID Type
                  </label>
                  <AuraSelect
                    ariaLabel="Photo ID type"
                    value={form.watch("idType")}
                    onChange={(val) =>
                      form.setValue(
                        "idType",
                        val as "Passport" | "Driver's License" | "National ID",
                        { shouldValidate: true }
                      )
                    }
                    options={[
                      {
                        value: "Passport",
                        label: "Passport",
                        sublabel: "International travel document",
                      },
                      {
                        value: "Driver's License",
                        label: "Driver's License",
                        sublabel: "State / UK driving licence",
                      },
                      {
                        value: "National ID",
                        label: "National ID",
                        sublabel: "Government photo ID card",
                      },
                    ]}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase mb-1">
                    Photo ID Number
                  </label>
                  <input
                    {...form.register("idNumber")}
                    placeholder="e.g. P12345678"
                    className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                  />
                  {form.formState.errors.idNumber && (
                    <p className="mt-1 text-xs text-[#E55A4B]">
                      {form.formState.errors.idNumber.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase mb-1">
                  {regionConfig.postalLabel}
                </label>
                <input
                  {...form.register("postalCode")}
                  placeholder={regionConfig.postalPlaceholder}
                  className="w-full sm:w-64 rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                />
                {form.formState.errors.postalCode && (
                  <p className="mt-1 text-xs text-[#E55A4B]">
                    {form.formState.errors.postalCode.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase mb-1">
                  Reason for Visit / Symptoms
                </label>
                <textarea
                  rows={3}
                  {...form.register("reason")}
                  placeholder="Briefly describe your symptoms or consultation goal..."
                  className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                />
                {form.formState.errors.reason && (
                  <p className="mt-1 text-xs text-[#E55A4B]">
                    {form.formState.errors.reason.message}
                  </p>
                )}
              </div>

              {/* HIPAA / UK GDPR Privacy Consent */}
              <div className="rounded-2xl bg-[#0B3C49]/5 dark:bg-white/5 p-4 border border-[#0B3C49]/10 dark:border-white/10">
                <p className="text-xs font-bold text-[#0B3C49] dark:text-[#3DDBB5] mb-1.5">
                  {regionConfig.privacyTitle}
                </p>
                <label className="flex items-start gap-2.5 text-xs text-[#445B63] dark:text-[#9CB8C0] cursor-pointer">
                  <input
                    type="checkbox"
                    {...form.register("privacyConsent")}
                    className="mt-0.5 accent-[#0B3C49]"
                  />
                  <span>{regionConfig.privacyNotice}</span>
                </label>
                {form.formState.errors.privacyConsent && (
                  <p className="mt-1 text-xs text-[#E55A4B]">
                    {form.formState.errors.privacyConsent.message}
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {/* STEP 5: PAYMENT / INSURANCE */}
          {step === 4 && (
            <motion.div
              key="step4"
              custom={direction}
              initial={{ opacity: 0, x: direction * 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -24 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="space-y-6"
            >
              <h2 className="font-serif text-3xl font-semibold">
                Payment & Insurance Coverage
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => form.setValue("paymentType", "SELF_PAY")}
                  className={`rounded-3xl p-5 text-left border transition-all ${
                    watchedPayment === "SELF_PAY"
                      ? "bg-[#0B3C49] text-white border-[#3DDBB5] shadow-lg"
                      : "bg-white/70 dark:bg-[#061920]/70 border-[#0B3C49]/15 dark:border-white/15"
                  }`}
                >
                  <CreditCard className="h-6 w-6 text-[#3DDBB5] mb-2" />
                  <p className="font-serif text-xl font-semibold">Self-Pay</p>
                  <p className="text-xs opacity-80 mt-1">
                    Pay at clinic or online ({formatCurrency(selectedDoctor?.consultationFee || 275, region)})
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => form.setValue("paymentType", "INSURANCE")}
                  className={`rounded-3xl p-5 text-left border transition-all ${
                    watchedPayment === "INSURANCE"
                      ? "bg-[#0B3C49] text-white border-[#3DDBB5] shadow-lg"
                      : "bg-white/70 dark:bg-[#061920]/70 border-[#0B3C49]/15 dark:border-white/15"
                  }`}
                >
                  <ShieldCheck className="h-6 w-6 text-[#3DDBB5] mb-2" />
                  <p className="font-serif text-xl font-semibold">
                    {region === "US"
                      ? "Health Insurance / Medicare"
                      : "Private Insurance / NHS Pathway"}
                  </p>
                  <p className="text-xs opacity-80 mt-1">
                    Submit {regionConfig.authTerm.toLowerCase()} with your card for direct billing
                  </p>
                </button>
              </div>

              {watchedPayment === "INSURANCE" && (
                <div className="rounded-3xl bg-white/70 dark:bg-[#061920]/70 p-6 border border-[#3DDBB5]/30 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-[#24B391]">
                      Showing {showAllInsurers ? "All US & UK" : region} Plans
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAllInsurers((v) => !v)}
                      className="text-xs font-semibold underline text-[#0B3C49] dark:text-[#3DDBB5]"
                    >
                      {showAllInsurers ? `Show ${region} Only` : "Show All Regions"}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase mb-1">
                        Insurance Provider
                      </label>
                      <AuraSelect
                        ariaLabel="Insurance provider"
                        value={watchedProviderId || ""}
                        placeholder="Select Provider..."
                        onChange={(val) =>
                          form.setValue("insuranceProviderId", val, {
                            shouldValidate: true,
                          })
                        }
                        options={visibleProviders.map((p) => ({
                          value: p.id,
                          label: p.name,
                          sublabel: `${p.region} • ${p.type} • Up to ${p.coverageRate}%`,
                        }))}
                      />
                      {form.formState.errors.insuranceProviderId && (
                        <p className="mt-1 text-xs text-[#E55A4B]">
                          {form.formState.errors.insuranceProviderId.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase mb-1">
                        {region === "US" ? "Group / Policy #" : "Membership Number"}
                      </label>
                      <input
                        {...form.register("policyNumber")}
                        placeholder={region === "US" ? "GRP-884210" : "BUP-449102"}
                        className="w-full rounded-2xl bg-white dark:bg-[#0B2933] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                      />
                      {form.formState.errors.policyNumber && (
                        <p className="mt-1 text-xs text-[#E55A4B]">
                          {form.formState.errors.policyNumber.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase mb-1">
                        Member ID
                      </label>
                      <input
                        {...form.register("memberId")}
                        placeholder="MEM-991048"
                        className="w-full rounded-2xl bg-white dark:bg-[#0B2933] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                      />
                      {form.formState.errors.memberId && (
                        <p className="mt-1 text-xs text-[#E55A4B]">
                          {form.formState.errors.memberId.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Card Front & Back Upload */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase mb-2">
                        Insurance Card (Front) *
                      </label>
                      <div className="flex items-center gap-3">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-dashed border-[#0B3C49]/40 dark:border-[#3DDBB5]/50 px-4 py-3 text-xs font-semibold hover:bg-[#3DDBB5]/10">
                          <Upload className="h-4 w-4 text-[#3DDBB5]" />
                          <span>{watchedCardFront ? "Replace Front" : "Upload Front"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleCardUpload("insuranceCardImage", e)}
                            className="hidden"
                          />
                        </label>
                        {watchedCardFront && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={watchedCardFront}
                            alt="Card front"
                            className="h-14 w-24 rounded-xl object-cover border border-[#3DDBB5]"
                          />
                        )}
                      </div>
                      {form.formState.errors.insuranceCardImage && (
                        <p className="mt-1 text-xs text-[#E55A4B]">
                          {form.formState.errors.insuranceCardImage.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase mb-2">
                        Insurance Card (Back — Optional)
                      </label>
                      <div className="flex items-center gap-3">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-dashed border-[#0B3C49]/30 dark:border-white/25 px-4 py-3 text-xs font-semibold hover:bg-[#3DDBB5]/10">
                          <Upload className="h-4 w-4 text-[#3DDBB5]" />
                          <span>{watchedCardBack ? "Replace Back" : "Upload Back"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleCardUpload("insuranceCardBack", e)}
                            className="hidden"
                          />
                        </label>
                        {watchedCardBack && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={watchedCardBack}
                            alt="Card back"
                            className="h-14 w-24 rounded-xl object-cover border border-[#3DDBB5]"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* STEP 6: REVIEW & CONFIRM */}
          {step === 5 && (
            <motion.div
              key="step5"
              custom={direction}
              initial={{ opacity: 0, x: direction * 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -24 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="space-y-6"
            >
              <h2 className="font-serif text-3xl font-semibold">
                Review & Confirm Appointment
              </h2>
              <div className="rounded-3xl bg-white/75 dark:bg-[#061920]/75 p-6 space-y-3 text-sm border border-[#0B3C49]/10 dark:border-white/10">
                <div className="flex justify-between">
                  <span className="text-[#445B63] dark:text-[#9CB8C0]">Campus</span>
                  <strong>{watchedBranch}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#445B63] dark:text-[#9CB8C0]">Department</span>
                  <strong>{selectedDept?.name}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#445B63] dark:text-[#9CB8C0]">Physician</span>
                  <strong>{selectedDoctor?.name}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#445B63] dark:text-[#9CB8C0]">Date & Slot</span>
                  <strong>
                    {formatRegionalDate(form.getValues("date"), region)} at{" "}
                    {form.getValues("timeSlot")}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#445B63] dark:text-[#9CB8C0]">Patient</span>
                  <strong>
                    {form.getValues("patientName")} ({form.getValues("idType")}:{" "}
                    {form.getValues("idNumber")})
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#445B63] dark:text-[#9CB8C0]">
                    {regionConfig.postalLabel}
                  </span>
                  <strong>{form.getValues("postalCode")}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#445B63] dark:text-[#9CB8C0]">Payment Mode</span>
                  <strong>
                    {watchedPayment === "INSURANCE"
                      ? `Insurance (${selectedProvider?.name || "Selected"})`
                      : "Self-Pay"}
                  </strong>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#0B3C49]/10 dark:border-white/10 text-base">
                  <span className="font-semibold">Consultation Fee</span>
                  <strong className="text-[#0B3C49] dark:text-[#3DDBB5]">
                    {formatCurrency(selectedDoctor?.consultationFee || 275, region)}
                  </strong>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation Controls */}
        <div className="mt-8 pt-6 border-t border-[#0B3C49]/10 dark:border-white/10 flex items-center justify-between">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => {
              setDirection(-1);
              setStep((s) => Math.max(0, s - 1));
            }}
            className="inline-flex items-center gap-2 rounded-full border border-[#0B3C49]/20 dark:border-white/20 px-5 py-3 text-sm font-semibold disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={nextStep}
              className="inline-flex items-center gap-2 rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-7 py-3 text-sm font-bold text-white dark:text-[#061920]"
            >
              Continue <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="inline-flex items-center gap-2 rounded-full bg-[#FF7A6B] px-8 py-3.5 text-sm font-bold text-white shadow-lg hover:bg-[#E55A4B] disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" />
              {form.formState.isSubmitting ? "Confirming..." : "Confirm Booking"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
