"use client";

import React, { useEffect } from "react";
import { useLowPower } from "@/hooks/useLowPower";

export function LenisProvider({ children }: { children: React.ReactNode }) {
  const { isLowPower, reducedMotion } = useLowPower();

  useEffect(() => {
    if (reducedMotion || isLowPower) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    const timer = window.setTimeout(async () => {
      if (cancelled) return;
      const [{ default: Lenis }, { default: gsap }, { ScrollTrigger }] =
        await Promise.all([
          import("lenis"),
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger);
      const lenis = new Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });

      lenis.on("scroll", ScrollTrigger.update);
      const update = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(update);
      gsap.ticker.lagSmoothing(0);

      cleanup = () => {
        gsap.ticker.remove(update);
        lenis.destroy();
      };
    }, 150);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      cleanup?.();
    };
  }, [isLowPower, reducedMotion]);

  return <>{children}</>;
}
