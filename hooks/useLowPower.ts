"use client";

import { useEffect, useState } from "react";

export interface PowerProfile {
  reducedMotion: boolean;
  isLowPower: boolean;
  isMobile: boolean;
  tabVisible: boolean;
}

export function useLowPower(): PowerProfile {
  const [profile, setProfile] = useState<PowerProfile>({
    reducedMotion: false,
    isLowPower: true, // start conservative on initial hydration, enable rich FX after idle check on capable desktop
    isMobile: false,
    tabVisible: true,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const compute = () => {
      const reducedMotion = mq.matches;
      const isMobile = window.innerWidth < 768;
      const cores = navigator.hardwareConcurrency ?? 8;
      const mem =
        (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
      const saveData =
        (navigator as Navigator & { connection?: { saveData?: boolean } })
          .connection?.saveData === true;

      const isLowPower =
        reducedMotion || isMobile || cores <= 4 || mem <= 4 || saveData;

      const next: PowerProfile = {
        reducedMotion,
        isLowPower,
        isMobile,
        tabVisible: document.visibilityState === "visible",
      };

      setProfile((prev) =>
        prev.reducedMotion === next.reducedMotion &&
        prev.isLowPower === next.isLowPower &&
        prev.isMobile === next.isMobile &&
        prev.tabVisible === next.tabVisible
          ? prev
          : next
      );
    };

    const timer = window.setTimeout(compute, 80);

    const onVisibility = () => {
      setProfile((p) => ({
        ...p,
        tabVisible: document.visibilityState === "visible",
      }));
    };

    mq.addEventListener("change", compute);
    window.addEventListener("resize", compute, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.clearTimeout(timer);
      mq.removeEventListener("change", compute);
      window.removeEventListener("resize", compute);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return profile;
}
