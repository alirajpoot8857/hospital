"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { WHY_CHOOSE_PILLARS } from "@/data/hospital-data";
import { RevealText } from "@/components/ui/RevealText";
import { useLowPower } from "@/hooks/useLowPower";

export function WhyChooseUs() {
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const { isLowPower, reducedMotion } = useLowPower();

  useEffect(() => {
    if (reducedMotion || isLowPower || !containerRef.current) return;
    let cancelled = false;
    const triggers: { kill: () => void }[] = [];

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ default: gsap }, { ScrollTrigger }]) => {
        if (cancelled || !containerRef.current) return;
        gsap.registerPlugin(ScrollTrigger);
        const steps = containerRef.current.querySelectorAll("[data-pillar-step]");
        steps.forEach((el, idx) => {
          triggers.push(
            ScrollTrigger.create({
              trigger: el,
              start: "top center",
              end: "bottom center",
              onEnter: () => setActiveIndex(idx),
              onEnterBack: () => setActiveIndex(idx),
            })
          );
        });
      }
    );

    return () => {
      cancelled = true;
      triggers.forEach((t) => t.kill());
    };
  }, [isLowPower, reducedMotion]);

  const progressRatio = (activeIndex + 1) / WHY_CHOOSE_PILLARS.length;

  return (
    <section ref={containerRef} className="cv-auto relative py-20 sm:py-28 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full animate-aurora"
        style={{ background: "radial-gradient(circle, rgba(61,219,181,0.12) 0%, transparent 70%)" }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#0F6E5A] dark:text-[#3DDBB5]">
            Why Families Trust AuraCare
          </span>
          <RevealText
            text="Clinical Mastery Wrapped in Warm Hospitality."
            as="h2"
            underline
            className="mt-3 font-serif text-3xl sm:text-5xl font-semibold text-[#0A1A1F] dark:text-white"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 relative pl-6 sm:pl-8 space-y-6">
            <div className="absolute left-2 top-3 bottom-3 w-[3px] rounded-full bg-[#0B3C49]/15 dark:bg-white/15">
              <div
                className="w-full h-full origin-top rounded-full bg-gradient-to-b from-[#3DDBB5] to-[#FF7A6B] transition-transform duration-500 ease-out"
                style={{ transform: `scaleY(${progressRatio})` }}
              />
            </div>

            {WHY_CHOOSE_PILLARS.map((pillar, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={pillar.step}
                  type="button"
                  data-pillar-step
                  onClick={() => setActiveIndex(idx)}
                  className={`w-full text-left rounded-3xl p-7 transition-all duration-300 border ${
                    isActive
                      ? "bg-[#0B3C49] text-white border-[#3DDBB5] shadow-2xl scale-[1.01]"
                      : "glass-card text-[#0A1A1F] dark:text-white border-[#0B3C49]/10 hover:border-[#3DDBB5]/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-mono text-xs font-bold tracking-widest ${
                        isActive ? "text-[#7CEAD0]" : "text-[#0F6E5A] dark:text-[#3DDBB5]"
                      }`}
                    >
                      PILLAR {pillar.step}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold ${
                        isActive
                          ? "bg-[#3DDBB5]/20 text-[#7CEAD0]"
                          : "bg-[#0B3C49]/10 dark:bg-white/10"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {pillar.metric}
                    </span>
                  </div>
                  <h3 className="mt-4 font-serif text-2xl font-semibold">
                    {pillar.title}
                  </h3>
                  <p
                    className={`mt-2 text-sm leading-relaxed ${
                      isActive
                        ? "text-white/80"
                        : "text-[#445B63] dark:text-[#9CB8C0]"
                    }`}
                  >
                    {pillar.desc}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-6 lg:sticky lg:top-28">
            <div className="relative h-[420px] sm:h-[500px] w-full overflow-hidden rounded-4xl shadow-2xl border border-white/20">
              {WHY_CHOOSE_PILLARS.map((pillar, idx) => (
                <div
                  key={pillar.step}
                  className={`absolute inset-0 transition-opacity duration-700 ${
                    idx === activeIndex ? "opacity-100" : "opacity-0 pointer-events-none"
                  }`}
                >
                  <Image
                    src={pillar.image}
                    alt={pillar.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#061920]/90 via-transparent to-transparent" />
                </div>
              ))}

              <div className="absolute top-6 right-7">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={WHY_CHOOSE_PILLARS[activeIndex].step}
                    initial={{ opacity: 0, y: -12, scale: 0.85 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 12, scale: 0.85 }}
                    transition={{ duration: 0.28 }}
                    className="inline-block font-serif text-6xl font-bold text-white/25"
                  >
                    {WHY_CHOOSE_PILLARS[activeIndex].step}
                  </motion.span>
                </AnimatePresence>
              </div>

              <div className="absolute bottom-7 left-7 right-7 text-white">
                <span className="rounded-full bg-[#3DDBB5] px-3.5 py-1 text-xs font-bold text-[#061920]">
                  {WHY_CHOOSE_PILLARS[activeIndex].metric}
                </span>
                <p className="mt-3 font-serif text-2xl font-semibold">
                  {WHY_CHOOSE_PILLARS[activeIndex].title}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
