"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";
import { useApp } from "@/hooks/useAppContext";
import { RevealText } from "@/components/ui/RevealText";

export default function PrivacyCompliancePage() {
  const { region, regionConfig } = useApp();

  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div>
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#24B391] dark:text-[#3DDBB5]">
            <ShieldCheck className="h-4 w-4" /> Trust & Compliance ({region})
          </span>
          <RevealText
            text="Privacy, Terms & Clinical Standards."
            as="h1"
            immediate
            className="mt-3 font-serif text-4xl sm:text-5xl font-semibold text-[#0A1A1F] dark:text-white"
          />
        </div>

        <section id="notices" className="rounded-3xl glass-card p-7 space-y-3">
          <h2 className="font-serif text-2xl font-semibold">
            {regionConfig.privacyTitle}
          </h2>
          <p className="text-sm text-[#445B63] dark:text-[#9CB8C0] leading-relaxed">
            {region === "US"
              ? "AuraCare Hospital complies with the Health Insurance Portability and Accountability Act (HIPAA). Your Protected Health Information (PHI) is encrypted in transit and at rest, used solely for treatment, payment, and healthcare operations unless you grant explicit written authorization."
              : "AuraCare Hospital UK processes personal and special-category health data in strict accordance with UK GDPR and the Data Protection Act 2018 under Care Quality Commission (CQC) clinical governance standards."}
          </p>
        </section>

        <section id="terms" className="rounded-3xl glass-card p-7 space-y-3">
          <h2 className="font-serif text-2xl font-semibold">
            Terms of Digital Services
          </h2>
          <p className="text-sm text-[#445B63] dark:text-[#9CB8C0] leading-relaxed">
            Online booking, telemedicine requests, and insurance coverage estimates do not replace emergency medical care. In any life-threatening emergency, immediately dial{" "}
            <strong>{regionConfig.emergencyNumber}</strong>.
          </p>
        </section>

        <section id="accessibility" className="rounded-3xl glass-card p-7 space-y-3">
          <h2 className="font-serif text-2xl font-semibold">
            Accessibility Commitment
          </h2>
          <p className="text-sm text-[#445B63] dark:text-[#9CB8C0] leading-relaxed">
            AuraCare strives for WCAG 2.1 AA conformance across all patient portals, keyboard navigation, high-contrast palettes, and reduced-motion preferences. Need assistance? Call {regionConfig.phone}.
          </p>
        </section>
      </div>
    </div>
  );
}
