"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { Ambulance, MapPin, PhoneCall, Siren } from "lucide-react";
import { RevealText } from "@/components/ui/RevealText";
import { useApp } from "@/hooks/useAppContext";

export default function EmergencyPage() {
  const { region, regionConfig } = useApp();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "dispatch@auracare.health",
    location: "",
    postalCode: "",
    emergencyType: "Cardiac / Chest Pain",
    notes: "",
    privacyConsent: true,
  });
  const [submitting, setSubmitting] = useState(false);

  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.privacyConsent) {
      toast.error("Please acknowledge the privacy notice.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          subject: `AMBULANCE DISPATCH (${region}) — ${form.emergencyType}`,
          message: `Pickup Address: ${form.location} (${form.postalCode}). Details: ${form.notes || "Urgent"}`,
          type: "AMBULANCE",
          metadata: { ...form, region },
        }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success(
        "Critical care transport dispatched! Dispatch coordinator is calling your phone."
      );
      setForm({
        name: "",
        phone: "",
        email: "dispatch@auracare.health",
        location: "",
        postalCode: "",
        emergencyType: "Cardiac / Chest Pain",
        notes: "",
        privacyConsent: true,
      });
    } catch {
      toast.error(
        `Please dial ${regionConfig.emergencyNumber} or ${regionConfig.phone} immediately!`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="rounded-4xl bg-gradient-to-br from-[#E55A4B] via-[#FF7A6B] to-[#0B3C49] p-8 sm:p-14 text-white shadow-2xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-xs font-bold uppercase tracking-widest">
              <Siren className="h-4 w-4 animate-pulse" /> 24/7 Trauma & Stroke ER ({region})
            </span>
            <RevealText
              text="Immediate Emergency Response."
              as="h1"
              immediate
              className="font-serif text-4xl sm:text-6xl font-semibold"
            />
            <p className="text-base text-white/90">
              For life-threatening emergencies, dial{" "}
              <strong>{regionConfig.emergencyNumber}</strong> immediately. For inter-facility or urgent AuraCare transport, call our 24/7 dispatch line below.
            </p>
          </div>

          <div className="flex flex-col gap-3 shrink-0">
            <a
              href={`tel:${regionConfig.emergencyNumber}`}
              className="inline-flex items-center justify-center gap-3 rounded-full bg-white px-8 py-4 text-lg font-bold text-[#0A1A1F] shadow-2xl hover:scale-105 transition-transform"
            >
              <PhoneCall className="h-6 w-6 text-[#E55A4B] animate-bounce" />
              Dial {regionConfig.emergencyNumber} Now
            </a>
            <a
              href={`tel:${regionConfig.phone.replace(/[^+\d]/g, "")}`}
              className="text-center text-sm font-semibold underline text-white/90"
            >
              AuraCare Direct ER: {regionConfig.phone}
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleDispatch}
            className="lg:col-span-7 rounded-4xl glass-card p-7 sm:p-10 space-y-5 shadow-lg"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF7A6B] text-white">
                <Ambulance className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-serif text-3xl font-semibold">
                  Request Critical Care Transport
                </h2>
                <p className="text-xs text-[#445B63] dark:text-[#9CB8C0]">
                  Ventilator-equipped mobile ICU with live telemetry
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Caller / Patient Name"
                className="rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
              />
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder={regionConfig.phonePlaceholder}
                className="rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Street Address & Cross Street"
                className="sm:col-span-2 rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
              />
              <input
                required
                value={form.postalCode}
                onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                placeholder={regionConfig.postalLabel}
                className="rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
              />
            </div>

            <select
              value={form.emergencyType}
              onChange={(e) =>
                setForm({ ...form, emergencyType: e.target.value })
              }
              className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
            >
              <option>Cardiac / Chest Pain</option>
              <option>Stroke / Sudden Weakness</option>
              <option>Accident / Trauma</option>
              <option>Maternity / Labor</option>
              <option>Pediatric Emergency</option>
              <option>Other Critical Transfer</option>
            </select>

            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Patient condition, consciousness, oxygen need..."
              className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
            />

            <label className="flex items-start gap-2.5 text-xs text-[#445B63] dark:text-[#9CB8C0] cursor-pointer">
              <input
                type="checkbox"
                checked={form.privacyConsent}
                onChange={(e) =>
                  setForm({ ...form, privacyConsent: e.target.checked })
                }
                className="mt-0.5 accent-[#0B3C49]"
              />
              <span>{regionConfig.privacyNotice}</span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-[#E55A4B] py-4 text-sm font-bold text-white shadow-lg hover:bg-[#FF7A6B]"
            >
              {submitting ? "Dispatching..." : "Dispatch Ambulance Now"}
            </button>
          </form>

          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-serif text-2xl font-semibold">
              {region} Emergency Bay Locations
            </h2>
            {regionConfig.branches.map((b) => (
              <div key={b.id} className="rounded-3xl glass-card p-6 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg font-semibold">{b.name}</h3>
                  <span className="rounded-full bg-[#FF7A6B]/15 px-3 py-1 text-xs font-bold text-[#E55A4B] dark:text-[#FF7A6B]">
                    {b.emergencyMins}
                  </span>
                </div>
                <p className="flex items-start gap-2 text-xs text-[#445B63] dark:text-[#9CB8C0]">
                  <MapPin className="h-4 w-4 text-[#3DDBB5] shrink-0" />
                  {b.address}
                </p>
                <a
                  href={`tel:${b.phone.replace(/[^+\d]/g, "")}`}
                  className="inline-block text-sm font-bold text-[#0B3C49] dark:text-[#3DDBB5] hover:underline"
                >
                  {b.phone}
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
