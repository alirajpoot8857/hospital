"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  Ambulance,
  FileDown,
  HeartPulse,
  ShieldCheck,
  Video,
} from "lucide-react";
import { HEALTH_PACKAGES } from "@/data/hospital-data";
import { formatCurrency } from "@/lib/utils";
import { RevealText } from "@/components/ui/RevealText";
import { useApp } from "@/hooks/useAppContext";

function OnlineServicesContent() {
  const sp = useSearchParams();
  const { region, regionConfig } = useApp();
  const initialPkg = sp.get("package") || HEALTH_PACKAGES[0].id;

  const [teleForm, setTeleForm] = useState({
    name: "",
    email: "",
    phone: "",
    specialty: "Cardiology",
    preferredTime: "",
    notes: "",
    privacyConsent: true,
  });
  const [pkgForm, setPkgForm] = useState({
    name: "",
    email: "",
    phone: "",
    packageId: initialPkg,
    preferredDate: "",
    privacyConsent: true,
  });
  const [loadingTele, setLoadingTele] = useState(false);
  const [loadingPkg, setLoadingPkg] = useState(false);

  const submitTele = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teleForm.privacyConsent) {
      toast.error("Please accept the privacy notice.");
      return;
    }
    setLoadingTele(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: teleForm.name,
          email: teleForm.email,
          phone: teleForm.phone,
          subject: `Telemedicine Request (${region}) — ${teleForm.specialty}`,
          message: `Preferred time: ${teleForm.preferredTime}. Notes: ${teleForm.notes || "None"}`,
          type: "TELEMEDICINE",
          metadata: { ...teleForm, region },
        }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success("Video consultation requested! Encrypted link will be emailed.");
      setTeleForm({
        name: "",
        email: "",
        phone: "",
        specialty: "Cardiology",
        preferredTime: "",
        notes: "",
        privacyConsent: true,
      });
    } catch {
      toast.error("Please fill in all required fields.");
    } finally {
      setLoadingTele(false);
    }
  };

  const submitPkg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkgForm.privacyConsent) {
      toast.error("Please accept the privacy notice.");
      return;
    }
    setLoadingPkg(true);
    const chosen = HEALTH_PACKAGES.find((p) => p.id === pkgForm.packageId);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: pkgForm.name,
          email: pkgForm.email,
          phone: pkgForm.phone,
          subject: `Health Checkup Package (${region}) — ${chosen?.name}`,
          message: `Scheduled for ${pkgForm.preferredDate}. Package fee: ${formatCurrency(chosen?.price || 0, region)}.`,
          type: "CONTACT",
          metadata: { ...pkgForm, region },
        }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success(`Booked ${chosen?.name}! Fasting instructions sent to your email.`);
      setPkgForm({
        name: "",
        email: "",
        phone: "",
        packageId: initialPkg,
        preferredDate: "",
        privacyConsent: true,
      });
    } catch {
      toast.error("Could not book checkup package.");
    } finally {
      setLoadingPkg(false);
    }
  };

  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#24B391] dark:text-[#3DDBB5]">
            Digital Care Hub ({region})
          </span>
          <RevealText
            text="Online Reports, Telemedicine & Preventive Packages."
            as="h1"
            immediate
            className="mt-3 font-serif text-4xl sm:text-6xl font-semibold text-[#0A1A1F] dark:text-white"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-3xl bg-[#0B3C49] text-white p-7 flex flex-col justify-between">
            <div>
              <FileDown className="h-8 w-8 text-[#3DDBB5] mb-4" />
              <h2 className="font-serif text-2xl font-semibold">
                Download Lab Reports
              </h2>
              <p className="mt-2 text-sm text-white/80">
                Access verified pathology, radiology, and cardiac echo PDF reports securely inside the Patient Portal.
              </p>
            </div>
            <Link
              href="/portal"
              className="mt-6 inline-flex items-center justify-center rounded-full bg-[#3DDBB5] px-5 py-3 text-sm font-bold text-[#061920]"
            >
              Open Patient Portal →
            </Link>
          </div>

          <div className="rounded-3xl glass-card p-7 flex flex-col justify-between">
            <div>
              <ShieldCheck className="h-8 w-8 text-[#24B391] mb-4" />
              <h2 className="font-serif text-2xl font-semibold">
                Instant Coverage Check
              </h2>
              <p className="mt-2 text-sm text-[#445B63] dark:text-[#9CB8C0]">
                {region === "US"
                  ? "Verify benefits across UnitedHealthcare, Aetna, Cigna, BCBS, and Medicare."
                  : "Verify benefits across Bupa, AXA Health, Aviva, Vitality, WPA, and NHS pathways."}
              </p>
            </div>
            <Link
              href="/insurance"
              className="mt-6 inline-flex items-center justify-center rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-5 py-3 text-sm font-bold text-white dark:text-[#061920]"
            >
              Check Coverage →
            </Link>
          </div>

          <div className="rounded-3xl bg-[#FF7A6B]/15 border border-[#FF7A6B]/30 p-7 flex flex-col justify-between">
            <div>
              <Ambulance className="h-8 w-8 text-[#E55A4B] dark:text-[#FF7A6B] mb-4" />
              <h2 className="font-serif text-2xl font-semibold">
                24/7 Emergency ({regionConfig.emergencyNumber})
              </h2>
              <p className="mt-2 text-sm text-[#445B63] dark:text-[#9CB8C0]">
                Need urgent patient transport with ventilator & paramedic telemetry? Dispatch now.
              </p>
            </div>
            <Link
              href="/emergency"
              className="mt-6 inline-flex items-center justify-center rounded-full bg-[#FF7A6B] px-5 py-3 text-sm font-bold text-white"
            >
              Emergency Dispatch →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <form
            onSubmit={submitTele}
            className="rounded-4xl glass-card p-7 sm:p-9 space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#3DDBB5]/20 text-[#0B3C49] dark:text-[#3DDBB5]">
                <Video className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-serif text-2xl font-semibold">
                  Telemedicine Video Consultation
                </h2>
                <p className="text-xs text-[#445B63] dark:text-[#9CB8C0]">
                  {region === "US" ? "HIPAA" : "UK GDPR"} encrypted HD video consult
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                value={teleForm.name}
                onChange={(e) => setTeleForm({ ...teleForm, name: e.target.value })}
                placeholder="Patient Full Name"
                className="rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
              />
              <input
                required
                value={teleForm.phone}
                onChange={(e) => setTeleForm({ ...teleForm, phone: e.target.value })}
                placeholder={regionConfig.phonePlaceholder}
                className="rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                type="email"
                value={teleForm.email}
                onChange={(e) => setTeleForm({ ...teleForm, email: e.target.value })}
                placeholder="Email for Video Link"
                className="rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
              />
              <select
                value={teleForm.specialty}
                onChange={(e) =>
                  setTeleForm({ ...teleForm, specialty: e.target.value })
                }
                className="rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
              >
                <option>Cardiology</option>
                <option>Neurology</option>
                <option>Pediatrics</option>
                <option>Maternity</option>
                <option>Diagnostics Review</option>
              </select>
            </div>

            <input
              required
              type="datetime-local"
              value={teleForm.preferredTime}
              onChange={(e) =>
                setTeleForm({ ...teleForm, preferredTime: e.target.value })
              }
              className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
            />

            <textarea
              rows={3}
              value={teleForm.notes}
              onChange={(e) => setTeleForm({ ...teleForm, notes: e.target.value })}
              placeholder="Symptoms or lab reports to review..."
              className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
            />

            <label className="flex items-start gap-2.5 text-xs text-[#445B63] dark:text-[#9CB8C0] cursor-pointer">
              <input
                type="checkbox"
                checked={teleForm.privacyConsent}
                onChange={(e) =>
                  setTeleForm({ ...teleForm, privacyConsent: e.target.checked })
                }
                className="mt-0.5 accent-[#0B3C49]"
              />
              <span>{regionConfig.privacyNotice}</span>
            </label>

            <button
              type="submit"
              disabled={loadingTele}
              className="w-full rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] py-3.5 text-sm font-bold text-white dark:text-[#061920]"
            >
              {loadingTele ? "Submitting..." : "Request Video Consultation"}
            </button>
          </form>

          <form
            onSubmit={submitPkg}
            className="rounded-4xl glass-card p-7 sm:p-9 space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FF7A6B]/20 text-[#E55A4B] dark:text-[#FF7A6B]">
                <HeartPulse className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-serif text-2xl font-semibold">
                  Book Preventive Health Package
                </h2>
                <p className="text-xs text-[#445B63] dark:text-[#9CB8C0]">
                  All-inclusive morning screening in VIP lounge
                </p>
              </div>
            </div>

            <select
              value={pkgForm.packageId}
              onChange={(e) =>
                setPkgForm({ ...pkgForm, packageId: e.target.value })
              }
              className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15 font-semibold"
            >
              {HEALTH_PACKAGES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {formatCurrency(p.price, region)}
                </option>
              ))}
            </select>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                value={pkgForm.name}
                onChange={(e) => setPkgForm({ ...pkgForm, name: e.target.value })}
                placeholder="Full Name"
                className="rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
              />
              <input
                required
                value={pkgForm.phone}
                onChange={(e) => setPkgForm({ ...pkgForm, phone: e.target.value })}
                placeholder={regionConfig.phonePlaceholder}
                className="rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                type="email"
                value={pkgForm.email}
                onChange={(e) => setPkgForm({ ...pkgForm, email: e.target.value })}
                placeholder="Email Address"
                className="rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
              />
              <input
                required
                type="date"
                value={pkgForm.preferredDate}
                onChange={(e) =>
                  setPkgForm({ ...pkgForm, preferredDate: e.target.value })
                }
                className="rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#445B63] dark:text-[#9CB8C0] cursor-pointer">
              <input
                type="checkbox"
                checked={pkgForm.privacyConsent}
                onChange={(e) =>
                  setPkgForm({ ...pkgForm, privacyConsent: e.target.checked })
                }
                className="mt-0.5 accent-[#0B3C49]"
              />
              <span>{regionConfig.privacyNotice}</span>
            </label>

            <button
              type="submit"
              disabled={loadingPkg}
              className="w-full rounded-full bg-[#FF7A6B] py-3.5 text-sm font-bold text-white hover:bg-[#E55A4B]"
            >
              {loadingPkg ? "Booking..." : "Reserve Health Checkup"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function OnlineServicesPage() {
  return (
    <Suspense fallback={<div className="p-20 text-center">Loading Online Services...</div>}>
      <OnlineServicesContent />
    </Suspense>
  );
}
