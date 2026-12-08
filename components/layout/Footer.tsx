"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Activity,
  Award,
  Clock,
  Facebook,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "@/hooks/useAppContext";
import type { RegionCode } from "@/lib/region";

const FOOTER_SERVICES_STRIP = [
  "Interventional Cardiology",
  "Stroke & Neurology",
  "Robotic Orthopedics",
  "Level-III NICU & Pediatrics",
  "Femto-LASIK Eye Care",
  "Digital Dentistry",
  "LDRP Birthing Suites",
  "3T Silent MRI Diagnostics",
];

export function Footer() {
  const { region, setRegion, regionConfig } = useApp();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showMap, setShowMap] = useState(false);

  const primaryBranch = regionConfig.branches[0];

  useEffect(() => {
    const id = window.setTimeout(() => setShowMap(true), 2500);
    return () => window.clearTimeout(id);
  }, []);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Newsletter Subscriber",
          email,
          subject: "AuraCare Health Dispatch Subscription",
          message: `Subscribed from footer (${region}) newsletter form.`,
          type: "NEWSLETTER",
        }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success("Subscribed to AuraCare Monthly Health Dispatch!");
      setEmail("");
    } catch {
      toast.error("Could not subscribe right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="cv-auto relative overflow-hidden bg-[#0B3C49] text-[#F6F1EA] pt-8 pb-10">
      {/* Services Marquee Strip Above Footer */}
      <div className="border-b border-white/10 pb-5 mb-14 overflow-hidden">
        <div className="animate-marquee flex items-center gap-8 text-xs font-semibold uppercase tracking-[0.24em] text-[#3DDBB5]/85">
          {[...FOOTER_SERVICES_STRIP, ...FOOTER_SERVICES_STRIP].map((svc, idx) => (
            <span key={`${svc}-${idx}`} className="inline-flex items-center gap-4 whitespace-nowrap">
              <span>{svc}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF7A6B]" />
            </span>
          ))}
        </div>
      </div>

      <div
        className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full"
        style={{ background: "radial-gradient(circle, rgba(61,219,181,0.16) 0%, transparent 70%)" }}
      />
      <div
        className="pointer-events-none absolute bottom-0 left-0 h-80 w-80 rounded-full"
        style={{ background: "radial-gradient(circle, rgba(255,122,107,0.12) 0%, transparent 70%)" }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Giant Hover-Wave AuraCare Wordmark + Newsletter */}
        <div className="border-b border-white/15 pb-12 mb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#3DDBB5]">
              <Award className="h-3.5 w-3.5" /> {regionConfig.regulatorBadge}
            </span>
            <h2 className="group mt-4 font-serif text-5xl sm:text-7xl lg:text-8xl font-semibold tracking-tight text-white select-none">
              {"AuraCare".split("").map((ch, idx) => (
                <span
                  key={idx}
                  style={{ transitionDelay: `${idx * 25}ms` }}
                  className={`inline-block transition-transform duration-300 group-hover:-translate-y-2 ${
                    idx >= 4 ? "text-[#3DDBB5]" : ""
                  }`}
                >
                  {ch}
                </span>
              ))}
            </h2>
          </div>

          <form
            onSubmit={handleSubscribe}
            className="w-full max-w-md rounded-3xl bg-white/10 p-2 backdrop-blur-md border border-white/15 flex items-center gap-2"
          >
            <Mail className="ml-3 h-4 w-4 text-[#3DDBB5] shrink-0" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Join our monthly health dispatch..."
              className="w-full bg-transparent px-2 py-2 text-sm text-white placeholder:text-white/60 focus:outline-none"
              aria-label="Email for newsletter"
            />
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-[#3DDBB5] px-4 py-2.5 text-xs font-bold text-[#061920] hover:bg-[#7CEAD0] transition-colors disabled:opacity-60 shrink-0"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? "..." : "Subscribe"}
            </button>
          </form>
        </div>

        {/* Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/15">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#3DDBB5] text-[#061920]">
                <Activity className="h-5 w-5" />
              </div>
              <span className="font-serif text-2xl font-semibold">AuraCare</span>
            </div>
            <p className="text-sm text-white/75 leading-relaxed">
              Quaternary care across the United States and United Kingdom—combining robotic precision, calm architecture, and seamless insurance coordination.
            </p>

            {/* Lightweight Region Selector */}
            <div className="pt-1">
              <label
                htmlFor="footer-region-select"
                className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#3DDBB5] mb-1.5"
              >
                <Globe className="h-3.5 w-3.5" /> Region & Currency
              </label>
              <select
                id="footer-region-select"
                value={region}
                onChange={(e) => setRegion(e.target.value as RegionCode)}
                className="rounded-xl bg-white/10 border border-white/20 px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-[#3DDBB5]"
              >
                <option value="US" className="text-[#0A1A1F]">
                  United States (USD $)
                </option>
                <option value="UK" className="text-[#0A1A1F]">
                  United Kingdom (GBP £)
                </option>
              </select>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="AuraCare on Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-[#3DDBB5] hover:text-[#061920] transition-colors"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="AuraCare on Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-[#3DDBB5] hover:text-[#061920] transition-colors"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="AuraCare on LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-[#3DDBB5] hover:text-[#061920] transition-colors"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-serif text-lg font-semibold text-white mb-4">
              Clinical & Digital
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li><Link href="/departments" className="hover:text-[#3DDBB5]">Departments</Link></li>
              <li><Link href="/doctors" className="hover:text-[#3DDBB5]">Find a Specialist</Link></li>
              <li><Link href="/services" className="hover:text-[#3DDBB5]">Treatments & Pricing</Link></li>
              <li><Link href="/book" className="hover:text-[#3DDBB5]">Book Appointment</Link></li>
              <li><Link href="/online-services" className="hover:text-[#3DDBB5]">Telemedicine & Reports</Link></li>
              <li><Link href="/insurance" className="hover:text-[#3DDBB5] inline-flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-[#3DDBB5]" /> Insurance & Billing</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg font-semibold text-white mb-4">
              {region === "US" ? "US Campuses" : "UK Campuses"}
            </h3>
            <ul className="space-y-3 text-sm text-white/75">
              {regionConfig.branches.map((b) => (
                <li key={b.id} className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-[#3DDBB5] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-white">{b.city}</p>
                    <p className="text-xs text-white/70">{b.address}</p>
                  </div>
                </li>
              ))}
              <li className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-[#3DDBB5] mt-0.5 shrink-0" />
                <span className="text-xs">{primaryBranch.hours}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-[#FF7A6B] mt-0.5 shrink-0" />
                <span className="text-xs">
                  24/7 Care: {regionConfig.phone} • Emergency: {regionConfig.emergencyNumber}
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg font-semibold text-white mb-4">
              {primaryBranch.city} Campus Map
            </h3>
            <div className="overflow-hidden rounded-3xl border border-white/15 bg-white/5">
              {showMap ? (
                <iframe
                  title={`AuraCare ${primaryBranch.city} Location Map`}
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(
                    primaryBranch.mapBbox
                  )}&layer=mapnik`}
                  className="h-36 w-full border-0 opacity-85 grayscale hover:grayscale-0 transition-all"
                  loading="lazy"
                />
              ) : (
                <div className="h-36 w-full flex items-center justify-center text-xs text-white/60 bg-[#061920]/40">
                  {primaryBranch.city} Campus Map
                </div>
              )}
              <div className="px-3.5 py-2 text-xs text-white/75 flex items-center justify-between">
                <span>{primaryBranch.name}</span>
                <Link href="/contact" className="text-[#3DDBB5] font-semibold hover:underline">
                  Directions →
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/65">
          <p>
            © {new Date().getFullYear()} AuraCare Hospital ({region}). {regionConfig.regulatorBadge}.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/privacy" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/privacy#terms" className="hover:text-white">
              Terms
            </Link>
            <Link href="/privacy#accessibility" className="hover:text-white">
              Accessibility
            </Link>
            <Link href="/privacy#notices" className="hover:text-white">
              {region === "US" ? "Notice of Privacy Practices" : "UK GDPR Notice"}
            </Link>
            <Link href="/portal" className="hover:text-white">
              Patient Portal
            </Link>
            <Link href="/admin" className="hover:text-white">
              Staff Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
