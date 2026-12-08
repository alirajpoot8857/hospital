"use client";

import React, { useEffect, useRef } from "react";
import { useLowPower } from "@/hooks/useLowPower";
import { cn } from "@/lib/utils";

interface ImageRevealProps {
  children: React.ReactNode;
  className?: string;
}

export function ImageReveal({ children, className }: ImageRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const { isLowPower, reducedMotion } = useLowPower();

  useEffect(() => {
    if (reducedMotion || isLowPower || !ref.current) return;
    let cancelled = false;
    let ctx: { revert: () => void } | undefined;

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ default: gsap }, { ScrollTrigger }]) => {
        if (cancelled || !ref.current) return;
        gsap.registerPlugin(ScrollTrigger);

        ctx = gsap.context(() => {
          gsap.fromTo(
            ref.current,
            { clipPath: "inset(0 0 100% 0 round 1.75rem)" },
            {
              clipPath: "inset(0 0 0% 0 round 1.75rem)",
              duration: 0.95,
              ease: "power3.out",
              scrollTrigger: {
                trigger: ref.current,
                start: "top 86%",
                once: true,
              },
            }
          );

          if (innerRef.current) {
            gsap.fromTo(
              innerRef.current,
              { scale: 1.1, yPercent: -3 },
              {
                scale: 1,
                yPercent: 3,
                ease: "none",
                scrollTrigger: {
                  trigger: ref.current,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              }
            );
          }
        }, ref);
      }
    );

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [isLowPower, reducedMotion]);

  return (
    <div ref={ref} className={cn("overflow-hidden rounded-3xl", className)}>
      <div ref={innerRef} className="relative h-full w-full">
        {children}
      </div>
    </div>
  );
}
