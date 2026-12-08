"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Activity,
  ArrowDown,
  ArrowRight,
  CalendarCheck,
  Cross,
  Dna,
  Heart,
  PhoneCall,
  Pill,
  Search,
  Shield,
  Stethoscope,
} from "lucide-react";
import { motion } from "framer-motion";
import { useApp } from "@/hooks/useAppContext";
import { useLowPower } from "@/hooks/useLowPower";
import { RevealText } from "@/components/ui/RevealText";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { HeroParticles } from "@/components/ui/HeroParticles";

export interface SearchableItem {
  id: string;
  label: string;
  sublabel: string;
  type: "Doctor" | "Department" | "Service";
  href: string;
}

const AVATARS = [
  "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=120&q=75",
  "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=120&q=75",
  "https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&w=120&q=75",
  "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=120&q=75",
];

export function HomeHero({
  searchItems,
  availableDoctorsCount,
}: {
  searchItems: SearchableItem[];
  availableDoctorsCount: number;
}) {
  const { region, regionConfig } = useApp();
  const { isLowPower } = useLowPower();
  const heroRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (isLowPower || !heroRef.current) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ default: gsap }, { ScrollTrigger }]) => {
        if (cancelled || !heroRef.current) return;
        gsap.registerPlugin(ScrollTrigger);

        const icons = Array.from(
          heroRef.current.querySelectorAll<HTMLElement>("[data-float-depth]")
        );
        const movers = icons.map((el) => ({
          depth: Number(el.dataset.floatDepth || 20),
          xTo: gsap.quickTo(el, "x", { duration: 0.55, ease: "power3.out" }),
          yTo: gsap.quickTo(el, "y", { duration: 0.55, ease: "power3.out" }),
        }));

        const onMouseMove = (e: MouseEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          for (const m of movers) {
            m.xTo(nx * m.depth);
            m.yTo(ny * m.depth);
          }
        };

        const ctx = gsap.context(() => {
          icons.forEach((el) => {
            const speed = Number(el.dataset.floatSpeed || 50);
            gsap.to(el, {
              yPercent: -speed / 2,
              ease: "none",
              scrollTrigger: {
                trigger: heroRef.current,
                start: "top top",
                end: "bottom top",
                scrub: true,
              },
            });
          });
        }, heroRef);

        window.addEventListener("mousemove", onMouseMove, { passive: true });
        cleanup = () => {
          window.removeEventListener("mousemove", onMouseMove);
          ctx.revert();
        };
      }
    );

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [isLowPower]);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return searchItems.slice(0, 6);
    return searchItems
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.sublabel.toLowerCase().includes(q) ||
          item.type.toLowerCase().includes(q)
      )
      .slice(0, 7);
  }, [query, searchItems]);

  return (
    <section
      ref={heroRef}
      className="relative -mt-28 min-h-[98vh] flex flex-col justify-center overflow-hidden pt-36 pb-16"
    >
      {/* Lightweight optional canvas particle layer */}
      <HeroParticles />

      {/* Lightweight Radial Glow Blobs (no expensive blur-3xl rasterization on mobile) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className={`${
            isLowPower ? "" : "animate-blob-morph"
          } absolute -top-24 -left-24 h-[420px] w-[420px] rounded-full opacity-75`}
          style={{
            background:
              "radial-gradient(circle, rgba(61,219,181,0.28) 0%, transparent 70%)",
          }}
        />
        <div
          className={`${
            isLowPower ? "" : "animate-blob-morph"
          } absolute top-1/4 -right-24 h-[460px] w-[460px] rounded-full opacity-75`}
          style={{
            animationDelay: "-5s",
            background:
              "radial-gradient(circle, rgba(22,104,125,0.24) 0%, transparent 70%)",
          }}
        />
        <div
          className={`${
            isLowPower ? "" : "animate-blob-morph"
          } absolute -bottom-24 left-1/3 h-[360px] w-[360px] rounded-full opacity-75`}
          style={{
            animationDelay: "-9s",
            background:
              "radial-gradient(circle, rgba(255,122,107,0.22) 0%, transparent 70%)",
          }}
        />
      </div>

      {/* Continuously Travelling ECG Line Behind Text */}
      <svg
        viewBox="0 0 1440 220"
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 w-full opacity-30 dark:opacity-35"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M 0 120 L 280 120 L 320 120 L 350 40 L 385 190 L 420 20 L 455 170 L 485 120 L 760 120 L 795 120 L 820 65 L 850 175 L 880 35 L 910 155 L 935 120 L 1440 120"
          stroke="#3DDBB5"
          strokeOpacity="0.16"
          strokeWidth="2"
        />
        <path
          d="M 0 120 L 280 120 L 320 120 L 350 40 L 385 190 L 420 20 L 455 170 L 485 120 L 760 120 L 795 120 L 820 65 L 850 175 L 880 35 L 910 155 L 935 120 L 1440 120"
          stroke="url(#ecgGrad)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={isLowPower ? "" : "animate-ecg-travel"}
        />
        <defs>
          <linearGradient id="ecgGrad" x1="0" y1="0" x2="1440" y2="0">
            <stop offset="0%" stopColor="#0B3C49" />
            <stop offset="50%" stopColor="#3DDBB5" />
            <stop offset="100%" stopColor="#FF7A6B" />
          </linearGradient>
        </defs>
      </svg>

      {/* 6 Floating Medical Icons (idle float + quickTo mouse-reactive depth) */}
      <div className="pointer-events-none absolute inset-0 hidden lg:block">
        <div
          data-float-depth="32"
          data-float-speed="80"
          className="animate-float-slow absolute top-36 left-[8%] flex h-14 w-14 items-center justify-center rounded-2xl glass-card shadow-xl text-[#0B3C49] dark:text-[#3DDBB5] rotate-12"
        >
          <Dna className="h-7 w-7" />
        </div>
        <div
          data-float-depth="46"
          data-float-speed="120"
          className="animate-float-slower absolute top-44 right-[10%] flex h-16 w-16 items-center justify-center rounded-3xl glass-card shadow-xl text-[#FF7A6B] -rotate-12"
        >
          <Heart className="h-8 w-8" />
        </div>
        <div
          data-float-depth="24"
          data-float-speed="65"
          className="animate-float-slow absolute bottom-32 left-[12%] flex h-12 w-12 items-center justify-center rounded-2xl glass-card shadow-xl text-[#24B391] -rotate-6"
        >
          <Pill className="h-6 w-6" />
        </div>
        <div
          data-float-depth="38"
          data-float-speed="105"
          className="animate-float-slower absolute bottom-28 right-[14%] flex h-14 w-14 items-center justify-center rounded-2xl glass-card shadow-xl text-[#0B3C49] dark:text-[#3DDBB5] rotate-6"
        >
          <Stethoscope className="h-7 w-7" />
        </div>
        <div
          data-float-depth="20"
          data-float-speed="55"
          className="animate-float-slow absolute top-[60%] right-[6%] flex h-12 w-12 items-center justify-center rounded-2xl glass-card shadow-xl text-[#3DDBB5]"
        >
          <Shield className="h-6 w-6" />
        </div>
        <div
          data-float-depth="28"
          data-float-speed="75"
          className="animate-float-slower absolute top-[55%] left-[6%] flex h-12 w-12 items-center justify-center rounded-2xl glass-card shadow-xl text-[#FF7A6B]"
        >
          <Cross className="h-6 w-6" />
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
        <div className="mx-auto max-w-4xl text-center">
          {/* Live Badge with Pulsing Ring & Animated Stacking Avatars */}
          <div className="inline-flex items-center gap-3 rounded-full glass-card px-4 py-1.5 text-xs sm:text-sm font-semibold text-[#0B3C49] dark:text-[#3DDBB5] shadow-sm">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3DDBB5] opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#3DDBB5]" />
            </span>

            <div className="flex -space-x-2">
              {AVATARS.map((src, idx) => (
                <motion.div
                  key={src}
                  initial={isLowPower ? false : { opacity: 0, x: -10, scale: 0.7 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  transition={{ delay: 0.1 + idx * 0.09, duration: 0.3 }}
                  className="relative h-6 w-6 overflow-hidden rounded-full ring-2 ring-white dark:ring-[#0B2933]"
                >
                  <Image
                    src={src}
                    alt="Available AuraCare physician"
                    fill
                    sizes="24px"
                    className="object-cover"
                  />
                </motion.div>
              ))}
            </div>

            <span>
              Doctors available now • {availableDoctorsCount} on duty ({region})
            </span>
          </div>

          <RevealText
            text="Healing, Reimagined."
            as="h1"
            mode="word"
            immediate
            shimmer={!isLowPower}
            className="mt-6 font-serif text-5xl sm:text-7xl lg:text-[5.5rem] font-semibold tracking-tight text-[#0A1A1F] dark:text-white"
          />

          <p className="mx-auto mt-6 max-w-2xl text-base sm:text-xl text-[#445B63] dark:text-[#9CB8C0] leading-relaxed">
            Precision clinical medicine across New York, Houston, London & Manchester—paired with seamless {regionConfig.authTerm.toLowerCase()} and same-day specialist care.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link href="/book">
              <MagneticButton
                withArrow
                className="rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-7 py-4 text-sm sm:text-base font-semibold text-white dark:text-[#061920] shadow-xl shadow-[#0B3C49]/20 hover:bg-[#105061] dark:hover:bg-[#7CEAD0]"
              >
                <CalendarCheck className="mr-2 h-5 w-5" />
                Book Appointment
              </MagneticButton>
            </Link>

            <Link href="/emergency">
              <MagneticButton className="rounded-full bg-[#FF7A6B] px-7 py-4 text-sm sm:text-base font-bold text-[#061920] shadow-xl shadow-[#FF7A6B]/25 hover:bg-[#FFA196]">
                <PhoneCall className="mr-2 h-5 w-5 animate-pulse" />
                Emergency 24/7 ({regionConfig.emergencyNumber})
              </MagneticButton>
            </Link>
          </div>

          {/* Quick Search Bar */}
          <div className="relative mx-auto mt-12 max-w-2xl">
            <div className="flex items-center rounded-full glass-card p-2 shadow-2xl shadow-[#0B3C49]/10">
              <Search className="ml-4 h-5 w-5 text-[#445B63] dark:text-[#3DDBB5] shrink-0" />
              <input
                type="text"
                value={query}
                onFocus={() => setFocused(true)}
                onBlur={() => setTimeout(() => setFocused(false), 180)}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search doctors, departments, or treatments..."
                aria-label="Search doctors, departments, or treatments"
                className="w-full bg-transparent px-4 py-2.5 text-sm sm:text-base text-[#0A1A1F] dark:text-white placeholder:text-[#445B63]/70 dark:placeholder:text-white/50 focus:outline-none"
              />
              <Link
                href={
                  suggestions[0]?.href ??
                  `/doctors?q=${encodeURIComponent(query)}`
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white dark:text-[#061920] shrink-0"
              >
                <span>Search</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {focused && suggestions.length > 0 && (
              <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-3xl border border-[#0B3C49]/15 dark:border-[#3DDBB5]/20 bg-white/95 dark:bg-[#0B2933]/95 backdrop-blur-xl shadow-2xl text-left">
                <div className="px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#445B63] dark:text-[#9CB8C0] border-b border-[#0B3C49]/10 dark:border-white/10">
                  Instant Suggestions
                </div>
                <ul className="divide-y divide-[#0B3C49]/5 dark:divide-white/5 max-h-72 overflow-y-auto">
                  {suggestions.map((item) => (
                    <li key={`${item.type}-${item.id}`}>
                      <Link
                        href={item.href}
                        className="flex items-center justify-between px-5 py-3 hover:bg-[#3DDBB5]/10 transition-colors"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#0A1A1F] dark:text-white">
                            {item.label}
                          </p>
                          <p className="text-xs text-[#445B63] dark:text-[#9CB8C0]">
                            {item.sublabel}
                          </p>
                        </div>
                        <span className="rounded-full bg-[#0B3C49]/10 dark:bg-[#3DDBB5]/15 px-3 py-1 text-[11px] font-semibold text-[#0B3C49] dark:text-[#3DDBB5]">
                          {item.type}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm text-[#445B63] dark:text-[#9CB8C0]">
            <span className="inline-flex items-center gap-1.5">
              <Activity className="h-4 w-4 text-[#3DDBB5]" /> Direct {regionConfig.authTerm}
            </span>
            <span>•</span>
            <span>{regionConfig.regulatorBadge}</span>
            <span>•</span>
            <span>Same-Day MRI & Lab Portal</span>
          </div>
        </div>
      </div>

      {/* Animated Scroll Indicator (Mouse + Looping Arrow) */}
      <div
        aria-hidden="true"
        className="mt-12 flex flex-col items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#445B63] dark:text-[#9CB8C0]"
      >
        <div className="flex h-8 w-5 items-start justify-center rounded-full border-2 border-[#0B3C49]/35 dark:border-[#3DDBB5]/45 p-1">
          <motion.span
            animate={isLowPower ? undefined : { y: [0, 10, 0], opacity: [1, 0.3, 1] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            className="h-1.5 w-1.5 rounded-full bg-[#3DDBB5]"
          />
        </div>
        <motion.div
          animate={isLowPower ? undefined : { y: [0, 4, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <ArrowDown className="h-3.5 w-3.5 text-[#0F6E5A] dark:text-[#3DDBB5]" />
        </motion.div>
      </div>
    </section>
  );
}
