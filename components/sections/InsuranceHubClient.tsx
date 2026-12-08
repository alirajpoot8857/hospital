"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  AlertTriangle,
  CheckCircle2,
  FileDown,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { downloadInsuranceChecklistPDF } from "@/lib/pdf";
import { RevealText } from "@/components/ui/RevealText";
import { TiltCard } from "@/components/ui/TiltCard";
import { Accordion } from "@/components/ui/Accordion";
import { AuraSelect } from "@/components/ui/AuraSelect";
import { useApp } from "@/hooks/useAppContext";

export interface InsuranceProviderCard {
  id: string;
  slug: string;
  name: string;
  region: string;
  type: string;
  logo: string;
  description: string;
  coverageRate: number;
  cashlessAvailable: boolean;
  hotline: string;
  plans: string[];
}

export interface DeptOption {
  slug: string;
  name: string;
}

interface CoverageResult {
  status: "Covered" | "Partially Covered" | "Not Covered";
  coverageRate: number;
  cashlessEligible: boolean;
  estimatedCost: number;
  insurerPays: number;
  estimatedCopay: number;
  authTerm: string;
  notes: string;
  provider: { name: string; type: string; region: string };
  department: { name: string };
  memberId: string;
  groupOrMembershipNumber: string;
}

export function InsuranceHubClient({
  providers,
  departments,
}: {
  providers: InsuranceProviderCard[];
  departments: DeptOption[];
}) {
  const { region, regionConfig } = useApp();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [regionScope, setRegionScope] = useState<"current" | "all">("current");
  const [claimMode, setClaimMode] = useState<"cashless" | "reimbursement">(
    "cashless"
  );

  const regionalProviders = useMemo(
    () => providers.filter((p) => p.region === region),
    [providers, region]
  );

  const [providerId, setProviderId] = useState(
    regionalProviders[0]?.id || providers[0]?.id || ""
  );
  const [memberId, setMemberId] = useState("UHC-9910482");
  const [groupOrMembershipNumber, setGroupOrMembershipNumber] =
    useState("GRP-884210");
  const [departmentSlug, setDepartmentSlug] = useState(
    departments[0]?.slug || "cardiology"
  );
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<CoverageResult | null>(null);

  useEffect(() => {
    const first = regionalProviders[0];
    if (first) {
      setProviderId(first.id);
      setMemberId(region === "US" ? "UHC-9910482" : "MEM-UK-7721");
      setGroupOrMembershipNumber(region === "US" ? "GRP-884210" : "BUP-449102");
    }
    setResult(null);
  }, [region, regionalProviders]);

  const filteredProviders = useMemo(() => {
    return providers.filter((p) => {
      if (regionScope === "current" && p.region !== region) return false;
      if (typeFilter !== "All" && p.type !== typeFilter) return false;
      const q = search.trim().toLowerCase();
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [providers, region, regionScope, search, typeFilter]);

  const handleCheckCoverage = async (e: React.FormEvent) => {
    e.preventDefault();
    setChecking(true);
    try {
      const res = await fetch("/api/insurance/check-coverage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerId,
          memberId,
          groupOrMembershipNumber,
          departmentSlug,
          region,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Check failed");
        return;
      }
      setResult(data);
    } catch {
      toast.error("Unable to verify coverage right now.");
    } finally {
      setChecking(false);
    }
  };

  const directSteps = [
    {
      title: "Present Photo ID & Card",
      desc: "Share your Passport/Driver's License and insurance card (front & back) at booking.",
    },
    {
      title: `${regionConfig.authTerm} Filing`,
      desc: `AuraCare coordinates ${regionConfig.authTerm.toLowerCase()} directly with your insurer.`,
    },
    {
      title: "Direct Hospital Billing",
      desc: "Receive specialist care while covered costs are settled directly with your plan.",
    },
    {
      title: "Co-Pay / Excess Only",
      desc: "Pay only your plan co-pay, deductible, or excess cleanly via the Patient Portal.",
    },
  ];

  const reimbursementSteps = [
    {
      title: "Receive Care & Itemized Bill",
      desc: "Complete your outpatient visit or diagnostic test via Self-Pay.",
    },
    {
      title: "Download Official PDFs",
      desc: "Access itemized receipts and clinical notes in the Patient Portal.",
    },
    {
      title: "Submit Claim Online",
      desc: "Upload your invoice in the 'My Insurance & Claims' tab.",
    },
    {
      title: "Direct Bank Settlement",
      desc: "Track 4-stage verification progress until payout arrives.",
    },
  ];

  const checklistItems = [
    "Valid Photo ID (Passport or Driver's License)",
    "Active Insurance Card (Front and Back copies / E-Card)",
    region === "US"
      ? "PCP referral letter (for HMO / managed care plans)"
      : "GP referral letter (for private PMI or NHS e-Referral pathway)",
    "Previous medical records, lab panels, and imaging",
  ];

  const faqs = [
    {
      q:
        region === "US"
          ? "How does Prior Authorization work for US plans?"
          : "How does Pre-authorisation work for UK insurers?",
      a:
        region === "US"
          ? "Our US billing coordinators verify benefits with UnitedHealthcare, Aetna, Cigna, BCBS, Humana, and Medicare, securing prior authorization before scheduled procedures."
          : "Once you receive a GP referral or open referral, share your Bupa, AXA Health, Aviva, Vitality, or WPA membership number and we request pre-authorisation directly.",
    },
    {
      q: "How does the NHS Referral Pathway option work in the UK?",
      a: "The NHS Referral Pathway is not a private insurer—eligible UK patients with a valid NHS GP referral can access designated diagnostic and elective pathways via NHS e-Referral.",
    },
    {
      q: "What if my Member ID ends in '00' in the Coverage Checker?",
      a: "In this mock verification engine, Member IDs or Group/Membership numbers ending in '00' simulate an inactive or out-of-network policy ('Not Covered') so you can test all eligibility states.",
    },
    {
      q: "Can a real insurer eligibility gateway be connected later?",
      a: "Yes—our /api/insurance/check-coverage endpoint isolates the mock evaluation adapter so an EDI 270/271 (US) or Healthcode (UK) gateway can be plugged in directly.",
    },
  ];

  return (
    <div className="py-16 sm:py-24 space-y-24">
      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-4xl bg-gradient-to-br from-[#0B3C49] via-[#105061] to-[#16687D] p-8 sm:p-14 text-white shadow-2xl relative overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#3DDBB5]/20 blur-3xl" />

          <div className="lg:col-span-8 space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#3DDBB5]">
              <Sparkles className="h-3.5 w-3.5" /> {region} Insurance & Direct Billing
            </span>
            <RevealText
              text="Your Coverage, Our Priority."
              as="h1"
              immediate
              className="font-serif text-4xl sm:text-6xl font-semibold"
            />
            <p className="text-base sm:text-lg text-white/85 max-w-2xl">
              {region === "US"
                ? "In-network billing and rapid prior authorization with UnitedHealthcare, Aetna, Cigna, Blue Cross Blue Shield, Humana, Kaiser-style HMO, Medicare, and Medicaid."
                : "Direct settlement and streamlined pre-authorisation with Bupa, AXA Health, Aviva Health, Vitality Health, WPA, corporate trusts, and NHS referral pathways."}
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#coverage-checker"
                className="rounded-full bg-[#3DDBB5] px-6 py-3.5 text-sm font-bold text-[#061920]"
              >
                Check Coverage Now
              </a>
              <Link
                href="/book"
                className="rounded-full border border-white/30 px-6 py-3.5 text-sm font-semibold hover:bg-white/10"
              >
                Book With Insurance →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 flex justify-center">
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="flex h-44 w-44 items-center justify-center rounded-full bg-white/10 backdrop-blur-md border border-[#3DDBB5]/40 shadow-2xl"
            >
              <ShieldCheck className="h-24 w-24 text-[#3DDBB5]" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Interactive Coverage Checker */}
      <section
        id="coverage-checker"
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleCheckCoverage}
            className="lg:col-span-6 rounded-4xl glass-card p-7 sm:p-10 space-y-5 shadow-xl"
          >
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#24B391] dark:text-[#3DDBB5]">
                Instant {region} Eligibility Estimator
              </span>
              <h2 className="mt-1 font-serif text-3xl font-semibold">
                Check Your Coverage
              </h2>
              <p className="mt-1 text-xs text-[#445B63] dark:text-[#9CB8C0]">
                Tip: End Member ID with &quot;00&quot; to test an inactive (&quot;Not Covered&quot;) state.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase mb-1.5">
                {region} Insurance Provider / Pathway
              </label>
              <AuraSelect
                ariaLabel="Insurance provider"
                value={providerId}
                onChange={setProviderId}
                options={(regionScope === "all"
                  ? providers
                  : regionalProviders
                ).map((p) => ({
                  value: p.id,
                  label: p.name,
                  sublabel: `${p.region} • ${p.type}`,
                }))}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase mb-1.5">
                  Member ID
                </label>
                <input
                  required
                  value={memberId}
                  onChange={(e) => setMemberId(e.target.value)}
                  placeholder={region === "US" ? "UHC-9910482" : "MEM-UK-7721"}
                  className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase mb-1.5">
                  {region === "US" ? "Group Number" : "Membership Number"}
                </label>
                <input
                  required
                  value={groupOrMembershipNumber}
                  onChange={(e) => setGroupOrMembershipNumber(e.target.value)}
                  placeholder={region === "US" ? "GRP-884210" : "BUP-449102"}
                  className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase mb-1.5">
                Treatment / Department
              </label>
              <AuraSelect
                ariaLabel="Treatment or department"
                value={departmentSlug}
                onChange={setDepartmentSlug}
                options={departments.map((d) => ({
                  value: d.slug,
                  label: d.name,
                }))}
              />
            </div>

            <button
              type="submit"
              disabled={checking}
              className="w-full rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] py-3.5 text-sm font-bold text-white dark:text-[#061920] shadow-lg"
            >
              {checking
                ? "Verifying Policy..."
                : `Verify Coverage & Estimate Co-Pay (${regionConfig.currency})`}
            </button>
          </form>

          {/* Animated Result Card */}
          <div className="lg:col-span-6">
            {result ? (
              <motion.div
                key={`${result.memberId}-${result.department.name}-${result.status}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-4xl glass-card p-7 sm:p-10 shadow-xl border-2 border-[#3DDBB5]/50 space-y-6"
              >
                {/* Animated Color Flood */}
                <motion.div
                  aria-hidden="true"
                  initial={{ scale: 0, opacity: 0.45 }}
                  animate={{ scale: 2.6, opacity: 0.12 }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                  className={`pointer-events-none absolute -top-12 -left-12 h-56 w-56 rounded-full ${
                    result.status === "Not Covered"
                      ? "bg-[#FF7A6B]"
                      : result.status === "Partially Covered"
                        ? "bg-amber-400"
                        : "bg-[#3DDBB5]"
                  }`}
                />

                <div className="relative flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {/* Shield morphing into Check / Warning / Cross */}
                    <motion.div
                      initial={{ scale: 0.5, rotate: -18 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 320, damping: 20 }}
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                        result.status === "Not Covered"
                          ? "bg-[#FF7A6B]/20 text-[#FF7A6B]"
                          : result.status === "Partially Covered"
                            ? "bg-amber-400/20 text-amber-500"
                            : "bg-[#3DDBB5]/20 text-[#24B391]"
                      }`}
                    >
                      {result.status === "Not Covered" ? (
                        <XCircle className="h-7 w-7" />
                      ) : result.status === "Partially Covered" ? (
                        <AlertTriangle className="h-7 w-7" />
                      ) : (
                        <svg viewBox="0 0 40 40" className="h-8 w-8">
                          <motion.path
                            d="M 12 20 L 18 26 L 28 14"
                            fill="none"
                            stroke="#24B391"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.55 }}
                          />
                        </svg>
                      )}
                    </motion.div>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-widest text-[#445B63] dark:text-[#9CB8C0]">
                        {result.provider.name} ({result.provider.region})
                      </span>
                      <h3 className="font-serif text-2xl font-semibold">
                        {result.status}
                      </h3>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                      result.status === "Not Covered"
                        ? "bg-[#FF7A6B]/20 text-[#E55A4B]"
                        : "bg-[#3DDBB5]/20 text-[#0B3C49] dark:text-[#3DDBB5]"
                    }`}
                  >
                    {result.coverageRate}% Covered
                  </span>
                </div>

                <p className="text-sm text-[#445B63] dark:text-[#9CB8C0]">
                  {result.notes}
                </p>

                <div className="grid grid-cols-3 gap-3 rounded-3xl bg-white/75 dark:bg-[#061920]/75 p-5 text-center border border-[#0B3C49]/10 dark:border-white/10">
                  <div>
                    <span className="block text-[11px] uppercase text-[#445B63] dark:text-[#9CB8C0]">
                      Est. Cost
                    </span>
                    <strong className="text-base sm:text-lg">
                      {formatCurrency(result.estimatedCost, region)}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[11px] uppercase text-[#24B391]">
                      Plan Pays
                    </span>
                    <strong className="text-base sm:text-lg text-[#24B391]">
                      {formatCurrency(result.insurerPays, region)}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[11px] uppercase text-[#E55A4B]">
                      Est. Co-Pay
                    </span>
                    <strong className="text-base sm:text-lg text-[#E55A4B]">
                      {formatCurrency(result.estimatedCopay, region)}
                    </strong>
                  </div>
                </div>

                <Link
                  href="/book"
                  className="inline-flex w-full items-center justify-center rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] py-3 text-sm font-bold text-white dark:text-[#061920]"
                >
                  Proceed to Book With {result.authTerm} →
                </Link>
              </motion.div>
            ) : (
              <div className="rounded-4xl glass-card p-10 text-center space-y-3 border border-dashed border-[#0B3C49]/25 dark:border-[#3DDBB5]/30">
                <ShieldCheck className="h-12 w-12 mx-auto text-[#3DDBB5]" />
                <h3 className="font-serif text-2xl font-semibold">
                  Instant Co-Pay Breakdown
                </h3>
                <p className="text-sm text-[#445B63] dark:text-[#9CB8C0]">
                  Select your {region} plan, enter your Member ID and{" "}
                  {region === "US" ? "Group Number" : "Membership Number"}, and pick a department to estimate your co-pay in {regionConfig.currency}.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Accepted Insurance Partners Directory */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#24B391] dark:text-[#3DDBB5]">
              Panel Network ({regionScope === "all" ? "US & UK" : region})
            </span>
            <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-semibold">
              Accepted Insurance Partners
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Region Toggle (Current Region vs All) */}
            <button
              type="button"
              onClick={() =>
                setRegionScope((s) => (s === "current" ? "all" : "current"))
              }
              className="rounded-full border border-[#0B3C49]/20 dark:border-[#3DDBB5]/30 px-4 py-2 text-xs font-bold text-[#0B3C49] dark:text-[#3DDBB5]"
            >
              {regionScope === "current"
                ? `Showing ${region} • Switch to All`
                : `Showing All • Switch to ${region}`}
            </button>

            {["All", "Private Health", "Government Programs", "Corporate"].map(
              (t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                    typeFilter === t
                      ? "bg-[#0B3C49] text-white dark:bg-[#3DDBB5] dark:text-[#061920]"
                      : "glass-card"
                  }`}
                >
                  {t}
                </button>
              )
            )}
          </div>
        </div>

        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#445B63]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search insurance partners..."
            className="w-full rounded-full glass-card pl-10 pr-4 py-2.5 text-sm focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProviders.map((p) => (
            <TiltCard key={p.id} cursorLabel="View">
              <div className="h-full rounded-3xl glass-card p-6 flex flex-col justify-between gap-5 shadow-sm hover:shadow-xl transition-shadow">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.logo}
                      alt={p.name}
                      className="h-11 w-28 rounded-xl object-contain"
                    />
                    <span className="rounded-full bg-[#3DDBB5]/20 px-3 py-1 text-[11px] font-bold text-[#0B3C49] dark:text-[#3DDBB5]">
                      {p.region} • {p.type}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-semibold">{p.name}</h3>
                  <p className="text-sm text-[#445B63] dark:text-[#9CB8C0]">
                    {p.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#0B3C49]/10 dark:border-white/10 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#445B63] dark:text-[#9CB8C0]">
                      Typical Coverage
                    </span>
                    <strong className="text-[#24B391] dark:text-[#3DDBB5]">
                      Up to {p.coverageRate}%
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#445B63] dark:text-[#9CB8C0]">
                      Hotline
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium">
                      <Phone className="h-3 w-3" /> {p.hotline}
                    </span>
                  </div>
                </div>
              </div>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* Direct Billing vs Reimbursement Stepper */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-4xl glass-card p-7 sm:p-12 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold">
                Direct Billing vs. Reimbursement
              </h2>
              <p className="text-sm text-[#445B63] dark:text-[#9CB8C0] mt-1">
                Toggle between direct {regionConfig.authTerm.toLowerCase()} and out-of-network reimbursement.
              </p>
            </div>
            <div className="inline-flex rounded-full bg-[#0B3C49]/10 dark:bg-[#061920] p-1">
              <button
                type="button"
                onClick={() => setClaimMode("cashless")}
                className={`rounded-full px-5 py-2 text-xs font-bold transition-colors ${
                  claimMode === "cashless"
                    ? "bg-[#0B3C49] text-white dark:bg-[#3DDBB5] dark:text-[#061920]"
                    : ""
                }`}
              >
                Direct Billing
              </button>
              <button
                type="button"
                onClick={() => setClaimMode("reimbursement")}
                className={`rounded-full px-5 py-2 text-xs font-bold transition-colors ${
                  claimMode === "reimbursement"
                    ? "bg-[#0B3C49] text-white dark:bg-[#3DDBB5] dark:text-[#061920]"
                    : ""
                }`}
              >
                Reimbursement
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {(claimMode === "cashless"
              ? directSteps
              : reimbursementSteps
            ).map((s, idx) => (
              <motion.div
                key={`${claimMode}-${s.title}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
                className="rounded-3xl bg-white/75 dark:bg-[#061920]/75 p-6 border border-[#0B3C49]/10 dark:border-white/10"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-[#3DDBB5] text-xs font-bold text-[#061920]">
                  0{idx + 1}
                </span>
                <h3 className="mt-4 font-serif text-xl font-semibold">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm text-[#445B63] dark:text-[#9CB8C0]">
                  {s.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Document Checklist + Download PDF + FAQs */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 rounded-4xl bg-[#0B3C49] text-white p-8 space-y-6 self-start">
          <h2 className="font-serif text-3xl font-semibold">
            Required Document Checklist ({region})
          </h2>
          <ul className="space-y-3 text-sm text-white/85">
            {checklistItems.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#3DDBB5] mt-0.5 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => {
              downloadInsuranceChecklistPDF(region);
              toast.success(`Downloaded ${region} Insurance Document Checklist PDF!`);
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#3DDBB5] py-3.5 text-sm font-bold text-[#061920]"
          >
            <FileDown className="h-4 w-4" /> Download {region} PDF Checklist
          </button>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <h2 className="font-serif text-3xl font-semibold">
            Insurance & Billing FAQs
          </h2>
          <Accordion items={faqs} />
        </div>
      </section>
    </div>
  );
}
