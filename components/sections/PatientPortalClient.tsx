"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  Calendar,
  CheckCircle2,
  CreditCard,
  FileDown,
  FileText,
  LogOut,
  Plus,
  Receipt,
  ShieldCheck,
  Trash2,
  Upload,
  User,
} from "lucide-react";
import { formatCurrency, safeJsonParse } from "@/lib/utils";
import { useApp } from "@/hooks/useAppContext";
import { formatRegionalDate } from "@/lib/region";
import { CardSkeletonGrid, HeartbeatLoader } from "@/components/ui/Loaders";
import {
  downloadAppointmentSlipPDF,
  downloadInvoicePDF,
  downloadMedicalReportPDF,
} from "@/lib/pdf";

type Tab = "appointments" | "reports" | "insurance" | "invoices" | "profile";

interface AppointmentRow {
  id: string;
  referenceCode: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  date: string;
  timeSlot: string;
  status: string;
  paymentType: string;
  preAuthStatus: string;
  policyNumber: string | null;
  consultationFee: number;
  doctor: { name: string };
  department: { name: string };
  insuranceProvider: { name: string } | null;
}

interface PolicyRow {
  id: string;
  policyNumber: string;
  memberId: string;
  holderName: string;
  planName: string;
  validUntil: string;
  coverageLimit: number;
  status: string;
  provider: { id: string; name: string; type: string };
}

interface ClaimRow {
  id: string;
  claimNumber: string;
  policyNumber: string;
  treatmentTitle: string;
  serviceDate: string;
  amountClaimed: number;
  approvedAmount: number | null;
  status: string;
  adminNote: string | null;
  timeline: string;
  provider: { name: string };
}

interface InvoiceRow {
  id: string;
  invoiceNumber: string;
  title: string;
  amount: number;
  insuranceCovered: number;
  patientPayable: number;
  status: string;
  paymentMethod: string | null;
  items: string;
  createdAt: string;
}

interface PrescriptionRow {
  id: string;
  doctorName: string;
  departmentName: string;
  date: string;
  diagnosis: string;
  medications: string;
  reportSummary: string;
}

interface UserProfile {
  name: string;
  email: string;
  phone: string | null;
  gender: string | null;
  age: number | null;
  bloodGroup: string | null;
  address: string | null;
  postalCode?: string | null;
}

export function PatientPortalClient({
  providers,
}: {
  providers: { id: string; name: string; type: string }[];
}) {
  const { region, regionConfig } = useApp();
  const [tab, setTab] = useState<Tab>("appointments");
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
  const [policies, setPolicies] = useState<PolicyRow[]>([]);
  const [claims, setClaims] = useState<ClaimRow[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [prescriptions, setPrescriptions] = useState<PrescriptionRow[]>([]);
  const [profile, setProfile] = useState<UserProfile>({
    name: "",
    email: "",
    phone: "",
    gender: "Female",
    age: 30,
    bloodGroup: "O+",
    address: "",
  });

  // Modals / forms
  const [rescheduleTarget, setRescheduleTarget] = useState<AppointmentRow | null>(null);
  const [newDate, setNewDate] = useState("");
  const [newSlot, setNewSlot] = useState("11:00 AM");

  const [payTarget, setPayTarget] = useState<InvoiceRow | null>(null);
  const [cardNumber, setCardNumber] = useState("4242 4242 4242 4242");
  const [paying, setPaying] = useState(false);
  const [paySuccess, setPaySuccess] = useState(false);

  const [newPolicy, setNewPolicy] = useState({
    providerId: providers[0]?.id || "",
    policyNumber: "",
    memberId: "",
    holderName: "",
    planName: "Gold Family Shield",
    validUntil: "2027-12-31",
    coverageLimit: 1000000,
  });

  const [newClaim, setNewClaim] = useState({
    providerId: providers[0]?.id || "",
    policyNumber: "",
    treatmentTitle: "",
    serviceDate: new Date().toISOString().slice(0, 10),
    amountClaimed: "",
    description: "",
    invoiceFile: "",
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [aRes, pRes, cRes, iRes, uRes] = await Promise.all([
        fetch("/api/appointments"),
        fetch("/api/insurance/policies"),
        fetch("/api/insurance/claims"),
        fetch("/api/invoices"),
        fetch("/api/portal/profile"),
      ]);
      const [aData, pData, cData, iData, uData] = await Promise.all([
        aRes.json(),
        pRes.json(),
        cRes.json(),
        iRes.json(),
        uRes.json(),
      ]);
      setAppointments(aData.appointments || []);
      setPolicies(pData.policies || []);
      setClaims(cData.claims || []);
      setInvoices(iData.invoices || []);
      setPrescriptions(uData.prescriptions || []);
      if (uData.user) setProfile(uData.user);
    } catch {
      toast.error("Could not load portal records.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const cancelAppointment = async (id: string) => {
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CANCELLED" }),
    });
    if (res.ok) {
      toast.success("Appointment cancelled.");
      loadAll();
    }
  };

  const submitReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleTarget) return;
    const res = await fetch(`/api/appointments/${rescheduleTarget.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: newDate, timeSlot: newSlot, status: "CONFIRMED" }),
    });
    if (res.ok) {
      toast.success("Appointment rescheduled!");
      setRescheduleTarget(null);
      loadAll();
    }
  };

  const addPolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/insurance/policies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newPolicy),
    });
    if (res.ok) {
      toast.success("Insurance policy saved!");
      setNewPolicy({
        providerId: providers[0]?.id || "",
        policyNumber: "",
        memberId: "",
        holderName: "",
        planName: "Gold Family Shield",
        validUntil: "2027-12-31",
        coverageLimit: 1000000,
      });
      loadAll();
    } else {
      const err = await res.json();
      toast.error(err.error || "Could not add policy");
    }
  };

  const deletePolicy = async (id: string) => {
    const res = await fetch(`/api/insurance/policies/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Policy removed.");
      loadAll();
    }
  };

  const submitClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/insurance/claims", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newClaim),
    });
    if (res.ok) {
      toast.success("Reimbursement claim submitted for review!");
      setNewClaim({
        providerId: providers[0]?.id || "",
        policyNumber: "",
        treatmentTitle: "",
        serviceDate: new Date().toISOString().slice(0, 10),
        amountClaimed: "",
        description: "",
        invoiceFile: "",
      });
      loadAll();
    } else {
      const err = await res.json();
      toast.error(err.error || "Claim submission failed");
    }
  };

  const handleInvoicePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payTarget) return;
    setPaying(true);
    const last4 = cardNumber.replace(/\s+/g, "").slice(-4) || "4242";
    const res = await fetch(`/api/invoices/${payTarget.id}/pay`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cardLast4: last4 }),
    });
    setPaying(false);
    if (res.ok) {
      setPaySuccess(true);
      toast.success("Payment successful! Receipt ready.");
      setTimeout(() => {
        setPayTarget(null);
        setPaySuccess(false);
        loadAll();
      }, 1300);
    }
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/portal/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    if (res.ok) toast.success("Profile updated!");
  };

  return (
    <div className="py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="rounded-4xl bg-[#0B3C49] text-white p-7 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xl">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#3DDBB5]">
              AuraCare Patient Sanctuary
            </span>
            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold">
              Welcome, {profile.name || "Patient"}
            </h1>
            <p className="text-xs sm:text-sm text-white/75 mt-1">
              {profile.email} • Blood Group: {profile.bloodGroup || "O+"}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/book"
              className="rounded-full bg-[#3DDBB5] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#061920]"
            >
              + New Appointment
            </Link>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2.5 text-xs sm:text-sm font-semibold hover:bg-white/20"
            >
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "appointments", label: "Appointments", icon: Calendar },
              { id: "reports", label: "Reports & Prescriptions", icon: FileText },
              { id: "insurance", label: "My Insurance & Claims", icon: ShieldCheck },
              { id: "invoices", label: "Invoices & Billing", icon: Receipt },
              { id: "profile", label: "Profile", icon: User },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all ${
                  tab === item.id
                    ? "bg-[#0B3C49] text-white dark:bg-[#3DDBB5] dark:text-[#061920] shadow-md"
                    : "glass-card hover:border-[#3DDBB5]"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="space-y-4">
            <HeartbeatLoader label="Loading your AuraCare records..." />
            <CardSkeletonGrid count={4} />
          </div>
        ) : (
          <>
            {/* APPOINTMENTS TAB */}
            {tab === "appointments" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {appointments.length === 0 ? (
                  <div className="col-span-2 rounded-3xl glass-card p-10 text-center">
                    No appointments yet.{" "}
                    <Link href="/book" className="text-[#24B391] font-bold underline">
                      Book your first visit
                    </Link>
                  </div>
                ) : (
                  appointments.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-3xl glass-card p-6 space-y-4 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-xs font-mono font-bold text-[#24B391] dark:text-[#3DDBB5]">
                            {a.referenceCode}
                          </span>
                          <h2 className="font-serif text-2xl font-semibold">
                            {a.doctor.name}
                          </h2>
                          <p className="text-xs text-[#445B63] dark:text-[#9CB8C0]">
                            {a.department.name} • {formatRegionalDate(a.date, region)} at {a.timeSlot}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            a.status === "CONFIRMED"
                              ? "bg-[#3DDBB5]/20 text-[#0B3C49] dark:text-[#3DDBB5]"
                              : a.status === "CANCELLED"
                                ? "bg-gray-200 text-gray-600"
                                : "bg-[#FF7A6B]/20 text-[#E55A4B]"
                          }`}
                        >
                          {a.status}
                        </span>
                      </div>

                      {a.paymentType === "INSURANCE" && (
                        <div className="rounded-2xl bg-[#0B3C49]/5 dark:bg-white/5 px-4 py-2.5 text-xs flex items-center justify-between">
                          <span>
                            {a.insuranceProvider?.name} ({a.policyNumber})
                          </span>
                          <span className="font-bold text-[#24B391] dark:text-[#3DDBB5]">
                            {regionConfig.authTerm}: {a.preAuthStatus}
                          </span>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() =>
                            downloadAppointmentSlipPDF({
                              referenceCode: a.referenceCode,
                              patientName: a.patientName,
                              patientEmail: a.patientEmail,
                              patientPhone: a.patientPhone,
                              departmentName: a.department.name,
                              doctorName: a.doctor.name,
                              date: a.date,
                              timeSlot: a.timeSlot,
                              paymentType: a.paymentType,
                              preAuthStatus: a.preAuthStatus,
                              insuranceProvider: a.insuranceProvider?.name,
                              policyNumber: a.policyNumber || undefined,
                              consultationFee: a.consultationFee,
                              region,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-full border border-[#0B3C49]/20 dark:border-white/20 px-3.5 py-1.5 text-xs font-semibold"
                        >
                          <FileDown className="h-3.5 w-3.5" /> Slip PDF
                        </button>
                        {a.status !== "CANCELLED" && a.status !== "COMPLETED" && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setRescheduleTarget(a);
                                setNewDate(a.date);
                                setNewSlot(a.timeSlot);
                              }}
                              className="rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-3.5 py-1.5 text-xs font-semibold text-white dark:text-[#061920]"
                            >
                              Reschedule
                            </button>
                            <button
                              type="button"
                              onClick={() => cancelAppointment(a.id)}
                              className="rounded-full bg-[#FF7A6B]/15 px-3.5 py-1.5 text-xs font-semibold text-[#E55A4B]"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* REPORTS & PRESCRIPTIONS TAB */}
            {tab === "reports" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {prescriptions.map((rx) => {
                  const meds = safeJsonParse<
                    { name: string; dosage: string; duration: string }[]
                  >(rx.medications, []);
                  return (
                    <div key={rx.id} className="rounded-3xl glass-card p-6 space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-xs font-bold text-[#24B391] dark:text-[#3DDBB5]">
                            {rx.departmentName} • {rx.date}
                          </span>
                          <h2 className="font-serif text-2xl font-semibold">
                            {rx.diagnosis}
                          </h2>
                          <p className="text-xs text-[#445B63] dark:text-[#9CB8C0]">
                            Prescribed by {rx.doctorName}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            downloadMedicalReportPDF({
                              patientName: profile.name,
                              doctorName: rx.doctorName,
                              departmentName: rx.departmentName,
                              date: rx.date,
                              diagnosis: rx.diagnosis,
                              reportSummary: rx.reportSummary,
                              medications: meds,
                              region,
                            })
                          }
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-4 py-2 text-xs font-bold text-white dark:text-[#061920]"
                        >
                          <FileDown className="h-3.5 w-3.5" /> Report PDF
                        </button>
                      </div>
                      <p className="text-sm text-[#445B63] dark:text-[#9CB8C0]">
                        {rx.reportSummary}
                      </p>
                      <div className="rounded-2xl bg-white/70 dark:bg-[#061920]/70 p-4 space-y-1.5 text-xs">
                        <p className="font-bold uppercase tracking-wider text-[#0B3C49] dark:text-[#3DDBB5]">
                          Medications
                        </p>
                        {meds.map((m) => (
                          <p key={m.name}>
                            • <strong>{m.name}</strong> — {m.dosage} ({m.duration})
                          </p>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* MY INSURANCE & CLAIMS TAB */}
            {tab === "insurance" && (
              <div className="space-y-10">
                {/* Saved Policies */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <div className="lg:col-span-7 space-y-4">
                    <h2 className="font-serif text-2xl font-semibold">
                      Saved Insurance Policies
                    </h2>
                    {policies.map((pol) => (
                      <div
                        key={pol.id}
                        className="rounded-3xl glass-card p-6 flex items-center justify-between gap-4"
                      >
                        <div>
                          <span className="rounded-full bg-[#3DDBB5]/20 px-3 py-0.5 text-[11px] font-bold text-[#0B3C49] dark:text-[#3DDBB5]">
                            {pol.provider.type} • {pol.status}
                          </span>
                          <h3 className="mt-2 font-serif text-xl font-semibold">
                            {pol.provider.name} — {pol.planName}
                          </h3>
                          <p className="text-xs text-[#445B63] dark:text-[#9CB8C0]">
                            Policy: {pol.policyNumber} | Member: {pol.memberId} | Limit:{" "}
                            {formatCurrency(pol.coverageLimit, region)} | Valid until {formatRegionalDate(pol.validUntil, region)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => deletePolicy(pol.id)}
                          aria-label="Remove policy"
                          className="rounded-full p-2.5 text-[#E55A4B] hover:bg-[#FF7A6B]/15"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Add Policy Form */}
                  <form
                    onSubmit={addPolicy}
                    className="lg:col-span-5 rounded-3xl glass-card p-6 space-y-3"
                  >
                    <h3 className="font-serif text-xl font-semibold flex items-center gap-2">
                      <Plus className="h-4 w-4 text-[#3DDBB5]" /> Add Insurance Policy
                    </h3>
                    <select
                      value={newPolicy.providerId}
                      onChange={(e) =>
                        setNewPolicy({ ...newPolicy, providerId: e.target.value })
                      }
                      className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                    >
                      {providers.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        required
                        value={newPolicy.policyNumber}
                        onChange={(e) =>
                          setNewPolicy({ ...newPolicy, policyNumber: e.target.value })
                        }
                        placeholder="Policy #"
                        className="rounded-2xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                      />
                      <input
                        required
                        value={newPolicy.memberId}
                        onChange={(e) =>
                          setNewPolicy({ ...newPolicy, memberId: e.target.value })
                        }
                        placeholder="Member ID"
                        className="rounded-2xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                      />
                    </div>
                    <input
                      required
                      value={newPolicy.holderName}
                      onChange={(e) =>
                        setNewPolicy({ ...newPolicy, holderName: e.target.value })
                      }
                      placeholder="Policyholder Full Name"
                      className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        required
                        value={newPolicy.planName}
                        onChange={(e) =>
                          setNewPolicy({ ...newPolicy, planName: e.target.value })
                        }
                        placeholder="Plan Name"
                        className="rounded-2xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                      />
                      <input
                        required
                        type="date"
                        value={newPolicy.validUntil}
                        onChange={(e) =>
                          setNewPolicy({ ...newPolicy, validUntil: e.target.value })
                        }
                        className="rounded-2xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] py-3 text-sm font-bold text-white dark:text-[#061920]"
                    >
                      Save Policy
                    </button>
                  </form>
                </div>

                {/* Claim History + Reimbursement Form */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <div className="lg:col-span-7 space-y-4">
                    <h2 className="font-serif text-2xl font-semibold">
                      Claim History & Live Progress
                    </h2>
                    {claims.map((clm) => {
                      const timeline = safeJsonParse<
                        {
                          step: string;
                          date: string;
                          note: string;
                          completed: boolean;
                        }[]
                      >(clm.timeline, []);
                      return (
                        <div
                          key={clm.id}
                          className="rounded-3xl glass-card p-6 space-y-4"
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <span className="font-mono text-xs font-bold text-[#24B391] dark:text-[#3DDBB5]">
                                {clm.claimNumber} • {clm.provider.name}
                              </span>
                              <h3 className="font-serif text-xl font-semibold">
                                {clm.treatmentTitle}
                              </h3>
                              <p className="text-xs text-[#445B63] dark:text-[#9CB8C0]">
                                Claimed: {formatCurrency(clm.amountClaimed, region)} • Service Date:{" "}
                                {formatRegionalDate(clm.serviceDate, region)}
                              </p>
                            </div>
                            <span className="rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-3 py-1 text-xs font-bold text-white dark:text-[#061920]">
                              {clm.status}
                            </span>
                          </div>

                          {/* Animated Timeline */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                            {timeline.map((step, i) => (
                              <motion.div
                                key={step.step}
                                initial={{ opacity: 0.5 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: i * 0.08 }}
                                className={`rounded-2xl p-3 text-xs border ${
                                  step.completed
                                    ? "bg-[#3DDBB5]/15 border-[#3DDBB5]"
                                    : "bg-white/40 dark:bg-[#061920]/40 border-transparent opacity-65"
                                }`}
                              >
                                <p className="font-bold">{step.step}</p>
                                <p className="text-[10px] opacity-80">{step.date}</p>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Submit Reimbursement Claim */}
                  <form
                    onSubmit={submitClaim}
                    className="lg:col-span-5 rounded-3xl glass-card p-6 space-y-3 self-start"
                  >
                    <h3 className="font-serif text-xl font-semibold">
                      Submit Reimbursement Claim
                    </h3>
                    <select
                      value={newClaim.providerId}
                      onChange={(e) =>
                        setNewClaim({ ...newClaim, providerId: e.target.value })
                      }
                      className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                    >
                      {providers.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                    <input
                      required
                      value={newClaim.policyNumber}
                      onChange={(e) =>
                        setNewClaim({ ...newClaim, policyNumber: e.target.value })
                      }
                      placeholder="Policy Number"
                      className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                    />
                    <input
                      required
                      value={newClaim.treatmentTitle}
                      onChange={(e) =>
                        setNewClaim({ ...newClaim, treatmentTitle: e.target.value })
                      }
                      placeholder="Treatment / Lab Test Title"
                      className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        required
                        type="date"
                        value={newClaim.serviceDate}
                        onChange={(e) =>
                          setNewClaim({ ...newClaim, serviceDate: e.target.value })
                        }
                        className="rounded-2xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                      />
                      <input
                        required
                        type="number"
                        value={newClaim.amountClaimed}
                        onChange={(e) =>
                          setNewClaim({ ...newClaim, amountClaimed: e.target.value })
                        }
                        placeholder={`Amount (${regionConfig.currency})`}
                        className="rounded-2xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                      />
                    </div>
                    <textarea
                      required
                      rows={2}
                      value={newClaim.description}
                      onChange={(e) =>
                        setNewClaim({ ...newClaim, description: e.target.value })
                      }
                      placeholder="Brief clinical details..."
                      className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                    />
                    <label className="flex cursor-pointer items-center gap-2 rounded-2xl border border-dashed border-[#0B3C49]/30 dark:border-[#3DDBB5]/40 px-4 py-2.5 text-xs font-semibold">
                      <Upload className="h-4 w-4 text-[#3DDBB5]" />
                      <span>
                        {newClaim.invoiceFile
                          ? "Invoice Attached ✓"
                          : "Upload Invoice Photo/Scan"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === "string") {
                              setNewClaim({
                                ...newClaim,
                                invoiceFile: reader.result,
                              });
                            }
                          };
                          reader.readAsDataURL(f);
                        }}
                      />
                    </label>
                    <button
                      type="submit"
                      className="w-full rounded-full bg-[#FF7A6B] py-3 text-sm font-bold text-white"
                    >
                      Submit Claim
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* INVOICES & BILLING TAB */}
            {tab === "invoices" && (
              <div className="space-y-4">
                {invoices.map((inv) => {
                  const items = safeJsonParse<
                    { label: string; qty: number; price: number }[]
                  >(inv.items, []);
                  return (
                    <div
                      key={inv.id}
                      className="rounded-3xl glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#24B391] dark:text-[#3DDBB5]">
                            {inv.invoiceNumber}
                          </span>
                          <span
                            className={`rounded-full px-3 py-0.5 text-[11px] font-bold ${
                              inv.status === "PAID"
                                ? "bg-[#3DDBB5]/20 text-[#0B3C49] dark:text-[#3DDBB5]"
                                : inv.status === "INSURANCE_CLAIMED"
                                  ? "bg-blue-500/15 text-blue-500"
                                  : "bg-[#FF7A6B]/20 text-[#E55A4B]"
                            }`}
                          >
                            {inv.status}
                          </span>
                        </div>
                        <h3 className="font-serif text-xl font-semibold">
                          {inv.title}
                        </h3>
                        <p className="text-xs text-[#445B63] dark:text-[#9CB8C0]">
                          Total: {formatCurrency(inv.amount, region)} • Insurance:{" "}
                          {formatCurrency(inv.insuranceCovered, region)} • Patient Payable:{" "}
                          <strong>{formatCurrency(inv.patientPayable, region)}</strong>
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            downloadInvoicePDF({
                              invoiceNumber: inv.invoiceNumber,
                              title: inv.title,
                              patientName: profile.name,
                              amount: inv.amount,
                              insuranceCovered: inv.insuranceCovered,
                              patientPayable: inv.patientPayable,
                              status: inv.status,
                              createdAt: inv.createdAt,
                              items,
                              region,
                            })
                          }
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#0B3C49]/20 dark:border-white/20 px-4 py-2 text-xs font-semibold"
                        >
                          <FileDown className="h-3.5 w-3.5" /> Invoice PDF
                        </button>
                        {inv.status === "PENDING" && (
                          <button
                            type="button"
                            onClick={() => setPayTarget(inv)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-5 py-2 text-xs font-bold text-white dark:text-[#061920]"
                          >
                            <CreditCard className="h-3.5 w-3.5" /> Pay Online (
                            {formatCurrency(inv.patientPayable, region)})
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* PROFILE TAB */}
            {tab === "profile" && (
              <form
                onSubmit={saveProfile}
                className="max-w-2xl rounded-3xl glass-card p-7 space-y-4"
              >
                <h2 className="font-serif text-2xl font-semibold">
                  Personal Health Profile
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    placeholder="Full Name"
                    className="rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                  />
                  <input
                    value={profile.phone || ""}
                    onChange={(e) =>
                      setProfile({ ...profile, phone: e.target.value })
                    }
                    placeholder="Phone"
                    className="rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                  />
                  <input
                    value={profile.bloodGroup || ""}
                    onChange={(e) =>
                      setProfile({ ...profile, bloodGroup: e.target.value })
                    }
                    placeholder="Blood Group (e.g. O+)"
                    className="rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                  />
                  <input
                    type="number"
                    value={profile.age || ""}
                    onChange={(e) =>
                      setProfile({ ...profile, age: Number(e.target.value) })
                    }
                    placeholder="Age"
                    className="rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                  />
                </div>
                <input
                  value={profile.address || ""}
                  onChange={(e) =>
                    setProfile({ ...profile, address: e.target.value })
                  }
                  placeholder="Home Address"
                  className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                />
                <input
                  value={profile.postalCode || ""}
                  onChange={(e) =>
                    setProfile({ ...profile, postalCode: e.target.value })
                  }
                  placeholder={regionConfig.postalLabel}
                  className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-7 py-3 text-sm font-bold text-white dark:text-[#061920]"
                >
                  Save Profile
                </button>
              </form>
            )}
          </>
        )}
      </div>

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={submitReschedule}
            className="w-full max-w-md rounded-3xl bg-white dark:bg-[#0B2933] p-6 space-y-4 shadow-2xl"
          >
            <h3 className="font-serif text-2xl font-semibold">
              Reschedule {rescheduleTarget.doctor.name}
            </h3>
            <input
              type="date"
              required
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="w-full rounded-2xl bg-[#F6F1EA] dark:bg-[#061920] px-4 py-3 text-sm"
            />
            <select
              value={newSlot}
              onChange={(e) => setNewSlot(e.target.value)}
              className="w-full rounded-2xl bg-[#F6F1EA] dark:bg-[#061920] px-4 py-3 text-sm"
            >
              {["09:30 AM", "11:00 AM", "12:30 PM", "02:30 PM", "04:30 PM"].map(
                (s) => (
                  <option key={s}>{s}</option>
                )
              )}
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="rounded-full px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-5 py-2 text-xs font-bold text-white dark:text-[#061920]"
              >
                Confirm New Time
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Online Payment Modal (Stripe Test Mode Simulation) */}
      {payTarget && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#0B2933] p-7 shadow-2xl">
            {paySuccess ? (
              <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="py-8 text-center space-y-3"
              >
                <CheckCircle2 className="h-16 w-16 mx-auto text-[#3DDBB5]" />
                <h3 className="font-serif text-2xl font-semibold">
                  Payment Confirmed!
                </h3>
                <p className="text-xs text-[#445B63] dark:text-[#9CB8C0]">
                  Receipt generated in your Invoices list.
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleInvoicePayment} className="space-y-4">
                <div>
                  <span className="text-xs font-bold uppercase text-[#24B391]">
                    Stripe Test Checkout
                  </span>
                  <h3 className="font-serif text-2xl font-semibold">
                    Pay {formatCurrency(payTarget.patientPayable, region)}
                  </h3>
                  <p className="text-xs text-[#445B63] dark:text-[#9CB8C0]">
                    {payTarget.invoiceNumber} — {payTarget.title}
                  </p>
                </div>
                <input
                  required
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  placeholder="4242 4242 4242 4242"
                  className="w-full rounded-2xl bg-[#F6F1EA] dark:bg-[#061920] px-4 py-3 text-sm font-mono"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    defaultValue="12/28"
                    placeholder="MM/YY"
                    className="rounded-2xl bg-[#F6F1EA] dark:bg-[#061920] px-4 py-3 text-sm font-mono"
                  />
                  <input
                    required
                    defaultValue="424"
                    placeholder="CVC"
                    className="rounded-2xl bg-[#F6F1EA] dark:bg-[#061920] px-4 py-3 text-sm font-mono"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setPayTarget(null)}
                    className="rounded-full px-4 py-2 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={paying}
                    className="rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-6 py-2.5 text-xs font-bold text-white dark:text-[#061920]"
                  >
                    {paying ? "Processing..." : "Pay Securely"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
