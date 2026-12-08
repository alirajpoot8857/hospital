"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { signOut } from "next-auth/react";
import { toast } from "sonner";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Activity,
  Building2,
  CalendarCheck,
  CheckCircle2,
  FileText,
  LogOut,
  MessageSquare,
  Plus,
  ShieldCheck,
  Stethoscope,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useApp } from "@/hooks/useAppContext";
import { CardSkeletonGrid, HeartbeatLoader } from "@/components/ui/Loaders";

type AdminTab =
  | "analytics"
  | "appointments"
  | "preauth"
  | "doctors"
  | "insurance"
  | "content";

interface AdminOverviewData {
  appointments: {
    id: string;
    referenceCode: string;
    patientName: string;
    date: string;
    timeSlot: string;
    status: string;
    paymentType: string;
    preAuthStatus: string;
    doctor: { name: string };
    department: { name: string };
  }[];
  doctors: {
    id: string;
    name: string;
    title: string;
    specialty: string;
    consultationFee: number;
    department: { name: string };
  }[];
  departments: { id: string; name: string; location: string; headDoctorName: string }[];
  providers: {
    id: string;
    name: string;
    region: string;
    type: string;
    coverageRate: number;
    logo: string;
    hotline: string;
  }[];
  preAuths: {
    id: string;
    policyNumber: string;
    memberId: string;
    estimatedCost: number;
    status: string;
    adminNote: string | null;
    provider: { name: string };
    appointment: {
      referenceCode: string;
      patientName: string;
      doctor: { name: string };
      department: { name: string };
    };
  }[];
  claims: {
    id: string;
    claimNumber: string;
    treatmentTitle: string;
    amountClaimed: number;
    status: string;
    adminNote: string | null;
    provider: { name: string };
    user: { name: string; email: string };
  }[];
  posts: { id: string; title: string; category: string; authorName: string }[];
  messages: {
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    type: string;
    status: string;
  }[];
}

const CHART_COLORS = ["#0B3C49", "#3DDBB5", "#FF7A6B", "#16687D", "#24B391", "#E55A4B"];

export function AdminDashboardClient({ adminName }: { adminName: string }) {
  const { region, regionConfig } = useApp();
  const [tab, setTab] = useState<AdminTab>("analytics");
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [noteById, setNoteById] = useState<Record<string, string>>({});

  // Create forms
  const [newDoc, setNewDoc] = useState({
    name: "",
    title: "Consultant Specialist",
    specialty: "",
    departmentId: "",
    gender: "Female",
    experienceYears: 10,
    consultationFee: 275,
    bio: "Board-certified specialist dedicated to compassionate patient outcomes.",
  });

  const [newDept, setNewDept] = useState({
    name: "",
    tagline: "",
    description: "",
    headDoctorName: "",
    location: "Wing E, Level 2",
  });

  const [newProvider, setNewProvider] = useState({
    name: "",
    region: "US" as "US" | "UK",
    type: "Private Health" as "Private Health" | "Government Programs" | "Corporate",
    description: "",
    coverageRate: 85,
    hotline: "+1 (800) 555-0100",
    website: "https://auracare.health",
    logo: "",
  });

  const [newBlog, setNewBlog] = useState({
    title: "",
    category: "Cardiology",
    excerpt: "",
    content: "",
    authorName: adminName,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview");
      const json = await res.json();
      setData(json);
      if (json.departments?.[0]?.id) {
        setNewDoc((prev) => ({
          ...prev,
          departmentId: prev.departmentId || json.departments[0].id,
        }));
      }
    } catch {
      toast.error("Failed to load admin dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const apptByDeptData = useMemo(() => {
    if (!data) return [];
    const counts: Record<string, number> = {};
    data.appointments.forEach((a) => {
      const key = a.department.name;
      counts[key] = (counts[key] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [data]);

  const claimsByStatusData = useMemo(() => {
    if (!data) return [];
    const counts: Record<string, number> = {};
    data.claims.forEach((c) => {
      counts[c.status] = (counts[c.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [data]);

  const claimsByProviderData = useMemo(() => {
    if (!data) return [];
    const counts: Record<string, number> = {};
    data.claims.forEach((c) => {
      counts[c.provider.name] = (counts[c.provider.name] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [data]);

  const updateApptStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      toast.success(`Appointment marked ${status}`);
      loadData();
    }
  };

  const reviewPreAuth = async (
    id: string,
    status: "APPROVED" | "REJECTED",
    estimatedCost: number
  ) => {
    const res = await fetch(`/api/insurance/preauth/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        approvedAmount: status === "APPROVED" ? Math.round(estimatedCost * 0.85) : 0,
        adminNote: noteById[id] || `Reviewed by ${adminName}`,
      }),
    });
    if (res.ok) {
      toast.success(`Pre-Auth ${status}`);
      loadData();
    }
  };

  const reviewClaim = async (
    id: string,
    status: "APPROVED" | "PAID" | "REJECTED",
    amountClaimed: number
  ) => {
    const res = await fetch(`/api/insurance/claims/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        approvedAmount: status === "REJECTED" ? 0 : amountClaimed,
        adminNote: noteById[id] || `Updated to ${status} by ${adminName}`,
      }),
    });
    if (res.ok) {
      toast.success(`Claim updated to ${status}`);
      loadData();
    }
  };

  const createDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/doctors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newDoc),
    });
    if (res.ok) {
      toast.success("Doctor added!");
      setNewDoc({ ...newDoc, name: "", specialty: "" });
      loadData();
    } else {
      const err = await res.json();
      toast.error(err.error || "Failed to add doctor");
    }
  };

  const deleteDoctor = async (id: string) => {
    const res = await fetch(`/api/doctors/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Doctor removed.");
      loadData();
    }
  };

  const createProvider = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/insurance/providers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newProvider),
    });
    if (res.ok) {
      toast.success("Insurance partner added!");
      setNewProvider({
        name: "",
        region: "US",
        type: "Private Health",
        description: "",
        coverageRate: 85,
        hotline: "+1 (800) 555-0100",
        website: "https://auracare.health",
        logo: "",
      });
      loadData();
    }
  };

  const deleteProvider = async (id: string) => {
    const res = await fetch(`/api/insurance/providers/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Insurance provider removed.");
      loadData();
    }
  };

  const createDept = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/overview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CREATE_DEPARTMENT", ...newDept }),
    });
    if (res.ok) {
      toast.success("Department created!");
      setNewDept({
        name: "",
        tagline: "",
        description: "",
        headDoctorName: "",
        location: "Wing E, Level 2",
      });
      loadData();
    }
  };

  const createBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/overview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CREATE_BLOG", ...newBlog }),
    });
    if (res.ok) {
      toast.success("Blog post published!");
      setNewBlog({
        title: "",
        category: "Cardiology",
        excerpt: "",
        content: "",
        authorName: adminName,
      });
      loadData();
    }
  };

  const resolveMessage = async (id: string) => {
    const res = await fetch("/api/admin/overview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "MARK_MESSAGE", id, status: "RESOLVED" }),
    });
    if (res.ok) {
      toast.success("Marked resolved");
      loadData();
    }
  };

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 space-y-6">
        <HeartbeatLoader label="Loading AuraCare Admin Control Center..." />
        <CardSkeletonGrid count={4} />
      </div>
    );
  }

  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Bar */}
        <div className="rounded-4xl bg-[#0B3C49] text-white p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#3DDBB5]">
              Hospital Command Center
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold mt-1">
              AuraCare Admin Console
            </h1>
            <p className="text-xs text-white/75 mt-1">Signed in as {adminName}</p>
          </div>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-xs font-semibold hover:bg-white/20 self-start sm:self-auto"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Appointments", val: data.appointments.length, icon: CalendarCheck },
            {
              label: `Pending ${regionConfig.authTerm}s`,
              val: data.preAuths.filter((p) => p.status === "PENDING").length,
              icon: ShieldCheck,
            },
            { label: "Insurance Claims", val: data.claims.length, icon: FileText },
            {
              label: "Open Messages",
              val: data.messages.filter((m) => m.status === "NEW").length,
              icon: MessageSquare,
            },
          ].map((k) => {
            const Icon = k.icon;
            return (
              <div key={k.label} className="rounded-3xl glass-card p-5 flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#3DDBB5]/20 text-[#0B3C49] dark:text-[#3DDBB5]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-[#445B63] dark:text-[#9CB8C0]">{k.label}</p>
                  <p className="font-serif text-3xl font-semibold">{k.val}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "analytics", label: "Charts & Insights", icon: Activity },
              { id: "appointments", label: "Appointments", icon: CalendarCheck },
              { id: "preauth", label: `${regionConfig.authTerm} & Claims`, icon: ShieldCheck },
              { id: "doctors", label: "Doctors & Depts", icon: Stethoscope },
              { id: "insurance", label: "Insurance Partners", icon: Building2 },
              { id: "content", label: "Blog & Messages", icon: MessageSquare },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors ${
                  tab === item.id
                    ? "bg-[#0B3C49] text-white dark:bg-[#3DDBB5] dark:text-[#061920]"
                    : "glass-card"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* ANALYTICS CHARTS */}
        {tab === "analytics" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-3xl glass-card p-6">
              <h2 className="font-serif text-xl font-semibold mb-4">
                Appointments by Department
              </h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={apptByDeptData}>
                    <XAxis dataKey="name" stroke="#445B63" fontSize={12} />
                    <YAxis allowDecimals={false} stroke="#445B63" fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#3DDBB5" radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-3xl glass-card p-6">
              <h2 className="font-serif text-xl font-semibold mb-4">
                Claims by Status
              </h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={claimsByStatusData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={85}
                      label
                    >
                      {claimsByStatusData.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={CHART_COLORS[idx % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-3 rounded-3xl glass-card p-6">
              <h2 className="font-serif text-xl font-semibold mb-4">
                Claims by Insurance Provider
              </h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={claimsByProviderData}>
                    <XAxis dataKey="name" stroke="#445B63" fontSize={12} />
                    <YAxis allowDecimals={false} stroke="#445B63" fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0B3C49" radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* APPOINTMENTS MANAGEMENT */}
        {tab === "appointments" && (
          <div className="space-y-3">
            {data.appointments.map((a) => (
              <div
                key={a.id}
                className="rounded-3xl glass-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <span className="font-mono text-xs font-bold text-[#24B391]">
                    {a.referenceCode} • {a.date} ({a.timeSlot})
                  </span>
                  <h3 className="font-serif text-xl font-semibold">
                    {a.patientName} → {a.doctor.name} ({a.department.name})
                  </h3>
                  <p className="text-xs text-[#445B63] dark:text-[#9CB8C0]">
                    Status: <strong>{a.status}</strong> | Payment: {a.paymentType} | {regionConfig.authTerm}: {a.preAuthStatus}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => updateApptStatus(a.id, "CONFIRMED")}
                    className="rounded-full bg-[#3DDBB5] px-4 py-1.5 text-xs font-bold text-[#061920]"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => updateApptStatus(a.id, "COMPLETED")}
                    className="rounded-full bg-[#0B3C49] px-4 py-1.5 text-xs font-bold text-white"
                  >
                    Complete
                  </button>
                  <button
                    type="button"
                    onClick={() => updateApptStatus(a.id, "CANCELLED")}
                    className="rounded-full bg-[#FF7A6B]/20 px-4 py-1.5 text-xs font-bold text-[#E55A4B]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* PRE-AUTHS & CLAIMS REVIEW */}
        {tab === "preauth" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold">
                {regionConfig.authTerm} Requests
              </h2>
              {data.preAuths.map((pa) => (
                <div key={pa.id} className="rounded-3xl glass-card p-5 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-bold text-[#24B391]">
                        {pa.provider.name} • {pa.policyNumber}
                      </span>
                      <h3 className="font-serif text-lg font-semibold">
                        {pa.appointment.patientName} ({pa.appointment.department.name})
                      </h3>
                      <p className="text-xs text-[#445B63] dark:text-[#9CB8C0]">
                        Est. Cost: {formatCurrency(pa.estimatedCost, region)} • Status: <strong>{pa.status}</strong>
                      </p>
                    </div>
                  </div>
                  <input
                    value={noteById[pa.id] ?? pa.adminNote ?? ""}
                    onChange={(e) =>
                      setNoteById({ ...noteById, [pa.id]: e.target.value })
                    }
                    placeholder="Reviewer note..."
                    className="w-full rounded-xl bg-white/80 dark:bg-[#061920] px-3 py-2 text-xs border border-[#0B3C49]/15"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => reviewPreAuth(pa.id, "APPROVED", pa.estimatedCost)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#3DDBB5] px-4 py-1.5 text-xs font-bold text-[#061920]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => reviewPreAuth(pa.id, "REJECTED", pa.estimatedCost)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#FF7A6B]/20 px-4 py-1.5 text-xs font-bold text-[#E55A4B]"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold">
                Reimbursement Claims
              </h2>
              {data.claims.map((clm) => (
                <div key={clm.id} className="rounded-3xl glass-card p-5 space-y-3">
                  <div>
                    <span className="font-mono text-xs font-bold text-[#24B391]">
                      {clm.claimNumber} • {clm.provider.name}
                    </span>
                    <h3 className="font-serif text-lg font-semibold">
                      {clm.treatmentTitle} — {clm.user.name}
                    </h3>
                    <p className="text-xs text-[#445B63] dark:text-[#9CB8C0]">
                      Claimed: {formatCurrency(clm.amountClaimed, region)} • Status: <strong>{clm.status}</strong>
                    </p>
                  </div>
                  <input
                    value={noteById[clm.id] ?? clm.adminNote ?? ""}
                    onChange={(e) =>
                      setNoteById({ ...noteById, [clm.id]: e.target.value })
                    }
                    placeholder="Audit / approval note..."
                    className="w-full rounded-xl bg-white/80 dark:bg-[#061920] px-3 py-2 text-xs border border-[#0B3C49]/15"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => reviewClaim(clm.id, "APPROVED", clm.amountClaimed)}
                      className="rounded-full bg-[#3DDBB5] px-3.5 py-1.5 text-xs font-bold text-[#061920]"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => reviewClaim(clm.id, "PAID", clm.amountClaimed)}
                      className="rounded-full bg-[#0B3C49] px-3.5 py-1.5 text-xs font-bold text-white"
                    >
                      Mark Paid
                    </button>
                    <button
                      type="button"
                      onClick={() => reviewClaim(clm.id, "REJECTED", clm.amountClaimed)}
                      className="rounded-full bg-[#FF7A6B]/20 px-3.5 py-1.5 text-xs font-bold text-[#E55A4B]"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* DOCTORS & DEPARTMENTS CRUD */}
        {tab === "doctors" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-3">
              <h2 className="font-serif text-2xl font-semibold">
                Physicians ({data.doctors.length})
              </h2>
              {data.doctors.map((d) => (
                <div
                  key={d.id}
                  className="rounded-2xl glass-card p-4 flex items-center justify-between"
                >
                  <div>
                    <p className="font-serif text-lg font-semibold">{d.name}</p>
                    <p className="text-xs text-[#445B63] dark:text-[#9CB8C0]">
                      {d.department.name} • {d.specialty} • {formatCurrency(d.consultationFee, region)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteDoctor(d.id)}
                    aria-label={`Remove ${d.name}`}
                    className="p-2 text-[#E55A4B] hover:bg-[#FF7A6B]/15 rounded-full"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5 space-y-6">
              <form onSubmit={createDoctor} className="rounded-3xl glass-card p-6 space-y-3">
                <h3 className="font-serif text-xl font-semibold flex items-center gap-2">
                  <Plus className="h-4 w-4 text-[#3DDBB5]" /> Add Specialist Doctor
                </h3>
                <input
                  required
                  value={newDoc.name}
                  onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })}
                  placeholder="Dr. Full Name"
                  className="w-full rounded-xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15"
                />
                <input
                  required
                  value={newDoc.specialty}
                  onChange={(e) => setNewDoc({ ...newDoc, specialty: e.target.value })}
                  placeholder="Specialty (e.g. Pediatric Cardiology)"
                  className="w-full rounded-xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15"
                />
                <select
                  value={newDoc.departmentId}
                  onChange={(e) => setNewDoc({ ...newDoc, departmentId: e.target.value })}
                  className="w-full rounded-xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15"
                >
                  {data.departments.map((dep) => (
                    <option key={dep.id} value={dep.id}>
                      {dep.name}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    value={newDoc.experienceYears}
                    onChange={(e) =>
                      setNewDoc({ ...newDoc, experienceYears: Number(e.target.value) })
                    }
                    placeholder="Years Exp"
                    className="rounded-xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15"
                  />
                  <input
                    type="number"
                    value={newDoc.consultationFee}
                    onChange={(e) =>
                      setNewDoc({ ...newDoc, consultationFee: Number(e.target.value) })
                    }
                    placeholder="Fee (PKR)"
                    className="rounded-xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] py-2.5 text-sm font-bold text-white dark:text-[#061920]"
                >
                  Add Doctor
                </button>
              </form>

              <form onSubmit={createDept} className="rounded-3xl glass-card p-6 space-y-3">
                <h3 className="font-serif text-xl font-semibold">Add Department</h3>
                <input
                  required
                  value={newDept.name}
                  onChange={(e) => setNewDept({ ...newDept, name: e.target.value })}
                  placeholder="Department Name"
                  className="w-full rounded-xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15"
                />
                <input
                  required
                  value={newDept.tagline}
                  onChange={(e) => setNewDept({ ...newDept, tagline: e.target.value })}
                  placeholder="Short Tagline"
                  className="w-full rounded-xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15"
                />
                <textarea
                  required
                  rows={2}
                  value={newDept.description}
                  onChange={(e) => setNewDept({ ...newDept, description: e.target.value })}
                  placeholder="Clinical overview..."
                  className="w-full rounded-xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15"
                />
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#3DDBB5] py-2.5 text-sm font-bold text-[#061920]"
                >
                  Create Department
                </button>
              </form>
            </div>
          </div>
        )}

        {/* INSURANCE PARTNERS CRUD */}
        {tab === "insurance" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-3">
              <h2 className="font-serif text-2xl font-semibold">
                Insurance Partners ({data.providers.length})
              </h2>
              {data.providers.map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl glass-card p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.logo}
                      alt={p.name}
                      className="h-10 w-20 rounded-lg object-contain"
                    />
                    <div>
                      <p className="font-serif text-lg font-semibold">{p.name}</p>
                      <p className="text-xs text-[#445B63] dark:text-[#9CB8C0]">
                        {p.region} • {p.type} • Up to {p.coverageRate}% • {p.hotline}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteProvider(p.id)}
                    aria-label={`Remove ${p.name}`}
                    className="p-2 text-[#E55A4B] hover:bg-[#FF7A6B]/15 rounded-full"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <form
              onSubmit={createProvider}
              className="lg:col-span-5 rounded-3xl glass-card p-6 space-y-3 self-start"
            >
              <h3 className="font-serif text-xl font-semibold">
                Add Insurance Partner
              </h3>
              <input
                required
                value={newProvider.name}
                onChange={(e) => setNewProvider({ ...newProvider, name: e.target.value })}
                placeholder="Insurer Name"
                className="w-full rounded-xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15"
              />
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={newProvider.region}
                  onChange={(e) =>
                    setNewProvider({
                      ...newProvider,
                      region: e.target.value as "US" | "UK",
                    })
                  }
                  className="rounded-xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15"
                >
                  <option value="US">US</option>
                  <option value="UK">UK</option>
                </select>
                <select
                  value={newProvider.type}
                  onChange={(e) =>
                    setNewProvider({
                      ...newProvider,
                      type: e.target.value as
                        | "Private Health"
                        | "Government Programs"
                        | "Corporate",
                    })
                  }
                  className="rounded-xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15"
                >
                  <option value="Private Health">Private Health</option>
                  <option value="Government Programs">Government Programs</option>
                  <option value="Corporate">Corporate</option>
                </select>
                <input
                  type="number"
                  min={10}
                  max={100}
                  value={newProvider.coverageRate}
                  onChange={(e) =>
                    setNewProvider({ ...newProvider, coverageRate: Number(e.target.value) })
                  }
                  placeholder="Coverage %"
                  className="rounded-xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15"
                />
              </div>
              <input
                required
                value={newProvider.hotline}
                onChange={(e) =>
                  setNewProvider({ ...newProvider, hotline: e.target.value })
                }
                placeholder="Hotline"
                className="w-full rounded-xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15"
              />
              <textarea
                required
                rows={2}
                value={newProvider.description}
                onChange={(e) =>
                  setNewProvider({ ...newProvider, description: e.target.value })
                }
                placeholder="Coverage description..."
                className="w-full rounded-xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15"
              />
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#0B3C49]/30 px-4 py-2.5 text-xs font-semibold">
                <Upload className="h-4 w-4 text-[#3DDBB5]" />
                <span>{newProvider.logo ? "Logo Uploaded ✓" : "Upload Partner Logo"}</span>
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
                        setNewProvider({ ...newProvider, logo: reader.result });
                      }
                    };
                    reader.readAsDataURL(f);
                  }}
                />
              </label>
              <button
                type="submit"
                className="w-full rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] py-2.5 text-sm font-bold text-white dark:text-[#061920]"
              >
                Save Partner
              </button>
            </form>
          </div>
        )}

        {/* BLOG & MESSAGES */}
        {tab === "content" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold">
                Inbound Messages & Dispatch Requests
              </h2>
              {data.messages.map((m) => (
                <div key={m.id} className="rounded-3xl glass-card p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="rounded-full bg-[#3DDBB5]/20 px-3 py-0.5 font-bold text-[#0B3C49] dark:text-[#3DDBB5]">
                      {m.type} • {m.status}
                    </span>
                    {m.status !== "RESOLVED" && (
                      <button
                        type="button"
                        onClick={() => resolveMessage(m.id)}
                        className="text-xs font-bold text-[#24B391] hover:underline"
                      >
                        Mark Resolved
                      </button>
                    )}
                  </div>
                  <h3 className="font-semibold text-sm">{m.subject}</h3>
                  <p className="text-xs text-[#445B63] dark:text-[#9CB8C0]">
                    {m.name} ({m.email}) — {m.message}
                  </p>
                </div>
              ))}
            </div>

            <form
              onSubmit={createBlog}
              className="rounded-3xl glass-card p-6 space-y-3 self-start"
            >
              <h2 className="font-serif text-2xl font-semibold">
                Publish Health Blog Post
              </h2>
              <input
                required
                value={newBlog.title}
                onChange={(e) => setNewBlog({ ...newBlog, title: e.target.value })}
                placeholder="Article Title"
                className="w-full rounded-xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15"
              />
              <input
                required
                value={newBlog.category}
                onChange={(e) => setNewBlog({ ...newBlog, category: e.target.value })}
                placeholder="Category"
                className="w-full rounded-xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15"
              />
              <input
                required
                value={newBlog.excerpt}
                onChange={(e) => setNewBlog({ ...newBlog, excerpt: e.target.value })}
                placeholder="Short excerpt..."
                className="w-full rounded-xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15"
              />
              <textarea
                required
                rows={4}
                value={newBlog.content}
                onChange={(e) => setNewBlog({ ...newBlog, content: e.target.value })}
                placeholder="Full article body..."
                className="w-full rounded-xl bg-white/80 dark:bg-[#061920] px-3 py-2.5 text-sm border border-[#0B3C49]/15"
              />
              <button
                type="submit"
                className="w-full rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] py-3 text-sm font-bold text-white dark:text-[#061920]"
              >
                Publish Article
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
