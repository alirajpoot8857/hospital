"use client";

import React, { useEffect, useRef, useState } from "react";
import { useLowPower } from "@/hooks/useLowPower";
import { useApp } from "@/hooks/useAppContext";

export function CustomCursor() {
  const { isLowPower } = useLowPower();
  const { cursorText, cursorMode } = useApp();
  const cursorRef = useRef<HTMLDivElement>(null);
  const [domMode, setDomMode] = useState<
    "default" | "hover" | "drag" | "text"
  >("default");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (isLowPower || typeof window === "undefined") {
      setEnabled(false);
      return;
    }
    const isPointerFine = window.matchMedia("(pointer: fine)").matches;
    if (!isPointerFine) return;
    setEnabled(true);

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    import("gsap").then(({ default: gsap }) => {
      if (cancelled || !cursorRef.current) return;
      const el = cursorRef.current;
      const xTo = gsap.quickTo(el, "x", { duration: 0.18, ease: "power3.out" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.18, ease: "power3.out" });

      const onMove = (e: MouseEvent) => {
        xTo(e.clientX);
        yTo(e.clientY);

        const target = e.target as HTMLElement | null;
        if (!target) return;

        if (target.closest("[data-cursor='drag']")) {
          setDomMode("drag");
        } else if (
          target.closest("a, button, [role='button'], [data-cursor='magnetic']")
        ) {
          setDomMode("hover");
        } else if (target.closest("input, textarea, [data-cursor='text']")) {
          setDomMode("text");
        } else {
          setDomMode("default");
        }
      };

      window.addEventListener("mousemove", onMove, { passive: true });
      cleanup = () => window.removeEventListener("mousemove", onMove);
    });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [isLowPower]);

  if (!enabled || isLowPower) return null;

  const activeMode = cursorText
    ? "card"
    : cursorMode !== "default"
      ? cursorMode
      : domMode;

  const label =
    activeMode === "card"
      ? cursorText
      : activeMode === "drag"
        ? "Drag"
        : "";

  const sizeClass =
    activeMode === "card" || activeMode === "drag"
      ? "h-16 w-16 -ml-8 -mt-8 rounded-full border-[#3DDBB5] bg-[#0B3C49]/92 text-[11px] font-bold uppercase tracking-wider text-white shadow-xl"
      : activeMode === "hover"
        ? "h-11 w-11 -ml-[22px] -mt-[22px] rounded-full border-[#3DDBB5] bg-[#3DDBB5]/15 backdrop-blur-sm"
        : activeMode === "text"
          ? "h-6 w-[3px] -ml-[1.5px] -mt-3 rounded-full border-0 bg-[#3DDBB5]"
          : "h-4 w-4 -ml-2 -mt-2 rounded-full border-[#0B3C49]/60 dark:border-[#3DDBB5]/70 bg-transparent";

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[90]"
      style={{ transform: "translate3d(-100px, -100px, 0)" }}
    >
      <div
        className={`flex items-center justify-center border transition-[width,height,margin,background-color,border-color] duration-200 ease-out ${sizeClass}`}
      >
        {label}
      </div>
    </div>
  );
}
