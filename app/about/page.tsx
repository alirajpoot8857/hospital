import React from "react";
import Image from "next/image";
import type { Metadata } from "next";
import { Award, Compass, HeartHandshake, ShieldCheck } from "lucide-react";
import { RevealText } from "@/components/ui/RevealText";
import { AboutGallery } from "@/components/sections/AboutGallery";
import { AboutTimeline } from "@/components/sections/AboutTimeline";

export const metadata: Metadata = {
  title: "About AuraCare Hospital",
  description:
    "Our story, leadership team, JCI accreditations, and restorative clinical architecture.",
};

const LEADERSHIP = [
  {
    name: "Dr. Marcus Sterling",
    role: "Chief Executive & Medical Director (US & UK)",
    image:
      "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Dr. Elena Vance",
    role: "Chair of Cardiovascular Sciences",
    image:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Charlotte Davies, MHA",
    role: "VP of Patient Experience & Insurance",
    image:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80",
  },
];

export default function AboutPage() {
  return (
    <div className="py-16 sm:py-24 space-y-24">
      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#24B391] dark:text-[#3DDBB5]">
            Our Philosophy & Heritage
          </span>
          <RevealText
            text="Designing a Hospital People Aren’t Afraid to Enter."
            as="h1"
            immediate
            className="font-serif text-4xl sm:text-6xl font-semibold text-[#0A1A1F] dark:text-white"
          />
          <p className="text-base sm:text-lg text-[#445B63] dark:text-[#9CB8C0] leading-relaxed">
            Since 2010, AuraCare has bridged quaternary surgical mastery across New York, Houston, London, and Manchester with circadian architecture and frictionless insurance care.
          </p>
        </div>
        <div className="lg:col-span-6 relative h-80 sm:h-[440px] overflow-hidden rounded-4xl shadow-2xl">
          <Image
            src="https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1200&q=80"
            alt="AuraCare Hospital Campus"
            fill
            sizes="600px"
            className="object-cover"
          />
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-[#0B3C49] text-white p-8 sm:p-10">
          <Compass className="h-8 w-8 text-[#3DDBB5] mb-4" />
          <h2 className="font-serif text-3xl font-semibold">Our Mission</h2>
          <p className="mt-3 text-sm sm:text-base text-white/80 leading-relaxed">
            To deliver life-saving precision medicine in an environment of radical empathy, transparent billing, and zero administrative burden for families.
          </p>
        </div>
        <div className="rounded-3xl glass-card p-8 sm:p-10">
          <HeartHandshake className="h-8 w-8 text-[#FF7A6B] mb-4" />
          <h2 className="font-serif text-3xl font-semibold">Our Vision</h2>
          <p className="mt-3 text-sm sm:text-base text-[#445B63] dark:text-[#9CB8C0] leading-relaxed">
            A connected healthcare ecosystem where preventive diagnostics, specialist care, and real-time insurer coverage work effortlessly together.
          </p>
        </div>
      </section>

      {/* History Timeline */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-serif text-3xl sm:text-5xl font-semibold mb-10">
          Milestones in Healing
        </h2>
        <AboutTimeline />
      </section>

      {/* Leadership */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-serif text-3xl sm:text-5xl font-semibold mb-10">
          Clinical Leadership
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {LEADERSHIP.map((leader) => (
            <div
              key={leader.name}
              className="rounded-3xl glass-card overflow-hidden shadow-sm"
            >
              <div className="relative h-72">
                <Image
                  src={leader.image}
                  alt={leader.name}
                  fill
                  sizes="400px"
                  className="object-cover object-top"
                />
              </div>
              <div className="p-6">
                <h3 className="font-serif text-2xl font-semibold">{leader.name}</h3>
                <p className="text-sm text-[#24B391] dark:text-[#3DDBB5]">
                  {leader.role}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Facilities Gallery with Lightbox */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-serif text-3xl sm:text-5xl font-semibold mb-4">
          Healing Spaces & Technology
        </h2>
        <p className="text-sm text-[#445B63] dark:text-[#9CB8C0] mb-8">
          Click any facility photograph to inspect in fullscreen.
        </p>
        <AboutGallery />
      </section>

      {/* Accreditations */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-4xl glass-card p-8 sm:p-12 flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <Award className="h-10 w-10 text-[#3DDBB5]" />
            <div>
              <h3 className="font-serif text-2xl font-semibold">
                Globally Accredited Quality
              </h3>
              <p className="text-sm text-[#445B63] dark:text-[#9CB8C0]">
                Independently audited every 24 months for surgical safety & infection control.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            {["The Joint Commission", "CQC Regulated (UK)", "CAP & UKAS Labs", "ISO 9001:2015"].map(
              (badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-4 py-2 text-xs font-bold text-white dark:text-[#061920]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" /> {badge}
                </span>
              )
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
