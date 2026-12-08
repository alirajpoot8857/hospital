"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HOSPITAL_TIMELINE } from "@/data/hospital-data";
import { useLowPower } from "@/hooks/useLowPower";

gsap.registerPlugin(ScrollTrigger);

export function AboutTimeline() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGLineElement>(null);
  const { reducedMotion } = useLowPower();

  useEffect(() => {
    if (reducedMotion || !wrapRef.current || !lineRef.current) return;

    const line = lineRef.current;
    const len = 1000;
    line.style.strokeDasharray = `${len}`;
    line.style.strokeDashoffset = `${len}`;

    const ctx = gsap.context(() => {
      gsap.to(line, {
        strokeDashoffset: 0,
        duration: 1.2,
        ease: "power2.out",
        scrollTrigger: {
          trigger: wrapRef.current,
          start: "top 80%",
          once: true,
        },
      });
    }, wrapRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div ref={wrapRef} className="relative">
      {/* SVG Connecting Line on desktop */}
      <svg
        viewBox="0 0 1000 12"
        preserveAspectRatio="none"
        className="hidden lg:block w-full h-3 mb-4"
        aria-hidden="true"
      >
        <line
          x1="0"
          y1="6"
          x2="1000"
          y2="6"
          stroke="#3DDBB5"
          strokeOpacity="0.2"
          strokeWidth="3"
        />
        <line
          ref={lineRef}
          x1="0"
          y1="6"
          x2="1000"
          y2="6"
          stroke="#3DDBB5"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {HOSPITAL_TIMELINE.map((item) => (
          <div key={item.year} className="rounded-3xl glass-card p-6 space-y-3">
            <span className="inline-block rounded-full bg-[#3DDBB5]/20 px-4 py-1 font-mono text-sm font-bold text-[#0B3C49] dark:text-[#3DDBB5]">
              {item.year}
            </span>
            <h3 className="font-serif text-xl font-semibold">{item.title}</h3>
            <p className="text-sm text-[#445B63] dark:text-[#9CB8C0]">
              {item.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
