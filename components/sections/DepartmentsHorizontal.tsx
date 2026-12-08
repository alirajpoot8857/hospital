"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MapPin } from "lucide-react";
import { useLowPower } from "@/hooks/useLowPower";
import { RevealText } from "@/components/ui/RevealText";
import type { DeptSummary } from "./ServicesOverview";

export function DepartmentsHorizontal({
  departments,
}: {
  departments: DeptSummary[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const { isLowPower, reducedMotion } = useLowPower();

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    if (reducedMotion || isLowPower || window.innerWidth < 1024) {
      section.style.height = "";
      return;
    }

    let cancelled = false;
    let ctx: { revert: () => void } | undefined;

    const getDistance = () =>
      Math.max(0, track.scrollWidth - window.innerWidth + 96);

    const syncHeight = () => {
      if (window.innerWidth < 1024) {
        section.style.height = "";
        return;
      }
      section.style.height = `${window.innerHeight + getDistance()}px`;
    };

    syncHeight();

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ default: gsap }, { ScrollTrigger }]) => {
        if (cancelled || !sectionRef.current || !trackRef.current) return;
        if (window.innerWidth < 1024) return;
        gsap.registerPlugin(ScrollTrigger);

        syncHeight();

        ctx = gsap.context(() => {
          const cards =
            track.querySelectorAll<HTMLElement>("[data-dept-card]");
          const skewSetter = gsap.quickTo(cards, "skewX", {
            duration: 0.3,
            ease: "power2.out",
          });

          gsap.fromTo(
            track,
            { x: 0 },
            {
              x: () => -getDistance(),
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top top",
                end: "bottom bottom",
                scrub: 0.65,
                invalidateOnRefresh: true,
                onUpdate: (self) => {
                  if (progressRef.current) {
                    progressRef.current.style.transform = `scaleX(${self.progress})`;
                  }
                  const vel = self.getVelocity();
                  const skew = Math.max(-2.2, Math.min(2.2, vel / -500));
                  skewSetter(skew);
                },
                onScrubComplete: () => skewSetter(0),
              },
            }
          );
        }, sectionRef);

        ScrollTrigger.refresh();
      }
    );

    const onResize = () => {
      syncHeight();
    };
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
      section.style.height = "";
      ctx?.revert();
    };
  }, [isLowPower, reducedMotion, departments.length]);

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#EAE1D5]/45 dark:bg-[#0B2933]/40 py-20 lg:py-0"
    >
      <div className="lg:sticky lg:top-0 lg:h-screen lg:flex lg:flex-col lg:justify-center overflow-hidden">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="block text-xs font-bold uppercase tracking-[0.22em] text-[#0F6E5A] dark:text-[#3DDBB5]">
              Horizontal Specialty Tour
            </span>
            <RevealText
              text="Inside AuraCare Departments"
              as="h2"
              underline
              className="mt-2 font-serif text-3xl sm:text-5xl font-semibold text-[#0A1A1F] dark:text-white"
            />
          </div>
          <Link
            href="/departments"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B3C49] dark:text-[#3DDBB5] hover:underline shrink-0"
          >
            View all departments <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div
          ref={trackRef}
          data-cursor="drag"
          className="flex gap-6 px-4 sm:px-6 lg:px-12 overflow-x-auto lg:overflow-visible lg:w-max snap-x snap-mandatory pb-4"
        >
          {departments.map((dept, index) => (
            <Link
              key={dept.id}
              data-dept-card
              href={`/departments/${dept.slug}`}
              className="group relative shrink-0 w-[85vw] sm:w-[420px] lg:w-[440px] h-[400px] rounded-3xl overflow-hidden shadow-xl snap-start border border-white/20"
            >
              <Image
                src={dept.image}
                alt={dept.name}
                fill
                sizes="(max-width: 768px) 85vw, 440px"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#061920] via-[#0B3C49]/40 to-transparent" />
              <div className="absolute inset-0 p-7 flex flex-col justify-between text-white">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/15 backdrop-blur-md px-3.5 py-1 text-xs font-semibold">
                    0{index + 1} / {dept.name}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-[#7CEAD0]">
                    <MapPin className="h-3.5 w-3.5" /> {dept.location}
                  </span>
                </div>

                <div>
                  <h3 className="font-serif text-3xl font-semibold">
                    {dept.name}
                  </h3>
                  <p className="mt-2 text-sm text-white/80 line-clamp-2">
                    {dept.tagline}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {dept.treatments.slice(0, 2).map((tr) => (
                      <span
                        key={tr}
                        className="rounded-full bg-[#3DDBB5]/20 border border-[#3DDBB5]/40 px-3 py-1 text-[11px] font-medium text-[#7CEAD0]"
                      >
                        {tr}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="hidden lg:block mx-auto mt-6 w-full max-w-md px-8">
          <div className="h-1 w-full overflow-hidden rounded-full bg-[#0B3C49]/15 dark:bg-white/15">
            <div
              ref={progressRef}
              className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#3DDBB5] to-[#FF7A6B]"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
