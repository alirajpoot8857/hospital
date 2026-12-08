"use client";

import React, { useEffect, useRef } from "react";
import { ArrowUp } from "lucide-react";

export function ScrollChrome() {
  const barRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const circumference = 2 * Math.PI * 19;
    if (ringRef.current) {
      ringRef.current.style.strokeDasharray = `${circumference}`;
      ringRef.current.style.strokeDashoffset = `${circumference}`;
    }

    let maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    let ticking = false;

    const updateDims = () => {
      maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
    };

    const paint = () => {
      ticking = false;
      const p = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${p})`;
      }
      if (ringRef.current) {
        ringRef.current.style.strokeDashoffset = `${circumference * (1 - p)}`;
      }
      if (btnRef.current) {
        const visible = p > 0.08;
        btnRef.current.style.opacity = visible ? "1" : "0";
        btnRef.current.style.pointerEvents = visible ? "auto" : "none";
        btnRef.current.style.transform = visible
          ? "translate3d(0, 0, 0) scale(1)"
          : "translate3d(0, 12px, 0) scale(0.85)";
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(paint);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateDims, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateDims);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[75] h-[3px] bg-transparent"
      >
        <div
          ref={barRef}
          className="h-full w-full origin-left bg-gradient-to-r from-[#3DDBB5] via-[#0F6E5A] to-[#FF7A6B]"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      <button
        ref={btnRef}
        type="button"
        onClick={scrollToTop}
        aria-label="Back to top"
        style={{ opacity: 0, pointerEvents: "none" }}
        className="fixed bottom-5 left-5 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-white/90 dark:bg-[#0B2933]/90 backdrop-blur-md text-[#0B3C49] dark:text-[#3DDBB5] shadow-xl border border-[#0B3C49]/10 dark:border-[#3DDBB5]/20 transition-[opacity,transform] duration-300 hover:scale-105"
      >
        <svg className="absolute inset-0 h-12 w-12 -rotate-90" viewBox="0 0 44 44">
          <circle
            cx="22"
            cy="22"
            r="19"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.15"
            strokeWidth="2.5"
          />
          <circle
            ref={ringRef}
            cx="22"
            cy="22"
            r="19"
            fill="none"
            stroke="#FF7A6B"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
        <ArrowUp className="relative h-4 w-4" />
      </button>
    </>
  );
}
