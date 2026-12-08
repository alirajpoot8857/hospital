"use client";

import React, { useEffect, useRef } from "react";
import { useLowPower } from "@/hooks/useLowPower";
import { cn } from "@/lib/utils";

interface RevealTextProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  mode?: "word" | "char" | "line";
  className?: string;
  delay?: number;
  immediate?: boolean;
  shimmer?: boolean;
  underline?: boolean;
}

export function RevealText({
  text,
  as: Tag = "h2",
  mode = "line",
  className,
  delay = 0,
  immediate = false,
  shimmer = false,
  underline = false,
}: RevealTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const { isLowPower, reducedMotion } = useLowPower();

  useEffect(() => {
    if (reducedMotion || isLowPower || !containerRef.current) return;
    let cancelled = false;
    let ctx: { revert: () => void } | undefined;

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ default: gsap }, { ScrollTrigger }]) => {
        if (cancelled || !containerRef.current) return;
        gsap.registerPlugin(ScrollTrigger);
        const targets = containerRef.current.querySelectorAll("[data-reveal-unit]");
        const animTarget = targets.length ? targets : containerRef.current;

        ctx = gsap.context(() => {
          const animVars = {
            yPercent: 0,
            rotate: 0,
            opacity: 1,
            duration: 0.7,
            stagger: mode === "char" ? 0.018 : 0.055,
            ease: "power3.out",
            delay,
          };

          const fromVars = { yPercent: 35, rotate: 1.5, opacity: 0 };

          if (immediate) {
            gsap.fromTo(animTarget, fromVars, animVars);
          } else {
            gsap.fromTo(animTarget, fromVars, {
              ...animVars,
              scrollTrigger: {
                trigger: containerRef.current,
                start: "top 88%",
                once: true,
              },
            });
          }

          if (underline && lineRef.current) {
            gsap.fromTo(
              lineRef.current,
              { scaleX: 0 },
              {
                scaleX: 1,
                duration: 0.85,
                ease: "power3.out",
                delay: delay + 0.2,
                scrollTrigger: immediate
                  ? undefined
                  : {
                      trigger: containerRef.current,
                      start: "top 88%",
                      once: true,
                    },
              }
            );
          }
        }, containerRef);
      }
    );

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [text, mode, delay, immediate, isLowPower, reducedMotion, underline]);

  const splitUnits =
    mode === "word"
      ? text.split(" ")
      : mode === "char" && text.length <= 24
        ? text.split("")
        : null;

  if (splitUnits) {
    return (
      <Tag
        ref={containerRef as never}
        className={cn("relative block leading-tight", className)}
      >
      <span
        className={cn(
          shimmer &&
            !isLowPower &&
            "bg-gradient-to-r from-current via-[#3DDBB5] to-current bg-clip-text animate-text-shimmer"
        )}
      >
        {splitUnits
          ? splitUnits.map((unit, i) => (
              <span key={i} className="inline-block overflow-hidden align-bottom">
                <span data-reveal-unit className="inline-block origin-bottom-left">
                  {unit === " " ? "\u00A0" : unit}
                  {mode === "word" && i < splitUnits.length - 1 ? "\u00A0" : ""}
                </span>
              </span>
            ))
          : text}
      </span>
      {underline && (
        <span
          ref={lineRef}
          aria-hidden="true"
          className="mt-2 block h-[3px] w-24 origin-left rounded-full bg-gradient-to-r from-[#3DDBB5] to-[#FF7A6B]"
        />
      )}
    </Tag>
  );
  }

  return (
    <Tag
      ref={containerRef as never}
      className={cn("relative block leading-tight", className)}
    >
      <span
        className={cn(
          shimmer &&
            !isLowPower &&
            "bg-gradient-to-r from-current via-[#3DDBB5] to-current bg-clip-text animate-text-shimmer"
        )}
      >
        {text}
      </span>
      {underline && (
        <span
          ref={lineRef}
          aria-hidden="true"
          className="mt-2 block h-[3px] w-24 origin-left rounded-full bg-gradient-to-r from-[#3DDBB5] to-[#FF7A6B]"
        />
      )}
    </Tag>
  );
}
