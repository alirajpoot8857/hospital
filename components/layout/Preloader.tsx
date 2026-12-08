"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLowPower } from "@/hooks/useLowPower";

export function Preloader() {
  const { isLowPower, reducedMotion } = useLowPower();
  const [visible, setVisible] = useState(false);
  const pulseDotRef = useRef<SVGCircleElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (reducedMotion || isLowPower || typeof window === "undefined") return;
    const seen = sessionStorage.getItem("auracare-preloaded");
    if (seen) return;

    setVisible(true);
    const start = performance.now();
    const duration = 1050;
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - pct, 3);

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${eased})`;
      }
      if (pctRef.current) {
        pctRef.current.textContent = `${Math.round(eased * 100)}%`;
      }
      if (pathRef.current && pulseDotRef.current) {
        const len = pathRef.current.getTotalLength();
        const pt = pathRef.current.getPointAtLength(len * eased);
        pulseDotRef.current.setAttribute("cx", String(pt.x));
        pulseDotRef.current.setAttribute("cy", String(pt.y));
      }

      if (pct < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        sessionStorage.setItem("auracare-preloaded", "1");
        setTimeout(() => setVisible(false), 100);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isLowPower, reducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader-wrap"
          className="fixed inset-0 z-[100] pointer-events-none"
          aria-label="Loading AuraCare Hospital"
        >
          <motion.div
            initial={{ y: 0 }}
            exit={{
              y: "-100%",
              transition: { duration: 0.42, delay: 0.08, ease: [0.76, 0, 0.24, 1] },
            }}
            className="absolute inset-0 bg-[#F6F1EA] dark:bg-[#061920]"
          />

          <motion.div
            initial={{ y: 0 }}
            exit={{
              y: "-100%",
              transition: { duration: 0.4, ease: [0.76, 0, 0.24, 1] },
            }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B3C49] text-[#F6F1EA]"
          >
            <div className="relative flex flex-col items-center gap-5 px-6">
              <svg
                viewBox="0 0 320 90"
                className="w-64 sm:w-80 h-24 overflow-visible"
                fill="none"
              >
                <defs>
                  <filter id="ecgGlow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="3.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <path
                  d="M 0 48 L 78 48 L 96 48 L 108 18 L 124 76 L 140 8 L 156 72 L 168 48 L 200 48 L 214 34 L 228 48 L 320 48"
                  stroke="#3DDBB5"
                  strokeOpacity="0.18"
                  strokeWidth="3"
                />
                <motion.path
                  ref={pathRef}
                  d="M 0 48 L 78 48 L 96 48 L 108 18 L 124 76 L 140 8 L 156 72 L 168 48 L 200 48 L 214 34 L 228 48 L 320 48"
                  stroke="#3DDBB5"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.95, ease: "easeInOut" }}
                />
                <circle
                  ref={pulseDotRef}
                  cx="0"
                  cy="48"
                  r="5.5"
                  fill="#FF7A6B"
                  filter="url(#ecgGlow)"
                />
              </svg>

              <motion.div
                initial={{ opacity: 0, scale: 0.88 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="text-center"
              >
                <span className="font-serif text-3xl sm:text-4xl tracking-tight text-white">
                  Aura<span className="text-[#3DDBB5]">Care</span>
                </span>
                <p className="mt-1 text-xs uppercase tracking-[0.28em] text-[#3DDBB5]/80">
                  Healing, Reimagined
                </p>
              </motion.div>

              <div className="flex items-center gap-3">
                <div className="h-1 w-40 overflow-hidden rounded-full bg-white/15">
                  <div
                    ref={barRef}
                    className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#3DDBB5] to-[#FF7A6B]"
                    style={{ transform: "scaleX(0)" }}
                  />
                </div>
                <span
                  ref={pctRef}
                  className="font-mono text-sm tabular-nums text-[#3DDBB5]"
                >
                  0%
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
