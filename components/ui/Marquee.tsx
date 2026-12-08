"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLowPower } from "@/hooks/useLowPower";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

interface MarqueeProps {
  children: React.ReactNode;
  className?: string;
  speedSeconds?: number;
}

export function Marquee({
  children,
  className,
  speedSeconds = 32,
}: MarqueeProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cloneRef = useRef<HTMLDivElement>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const { isLowPower, reducedMotion } = useLowPower();

  useEffect(() => {
    if (cloneRef.current) {
      cloneRef.current.inert = true;
    }
  }, []);

  useEffect(() => {
    if (reducedMotion || isLowPower || !trackRef.current || !wrapRef.current) return;

    let ctx: gsap.Context | null = null;
    const idleId = window.setTimeout(() => {
      if (!trackRef.current || !wrapRef.current) return;
      ctx = gsap.context(() => {
        const tween = gsap.to(trackRef.current, {
          xPercent: -50,
          duration: speedSeconds,
          ease: "none",
          repeat: -1,
        });
        tweenRef.current = tween;

        ScrollTrigger.create({
          trigger: wrapRef.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const vel = self.getVelocity();
            const dir = self.direction === -1 ? -1 : 1;
            const boost = Math.min(2.8, 1 + Math.abs(vel) / 900);
            gsap.to(tween, {
              timeScale: dir * boost,
              duration: 0.25,
              overwrite: "auto",
            });
          },
        });
      }, wrapRef);
    }, 180);

    return () => {
      window.clearTimeout(idleId);
      tweenRef.current = null;
      ctx?.revert();
    };
  }, [isLowPower, reducedMotion, speedSeconds]);

  return (
    <div
      ref={wrapRef}
      onMouseEnter={() => tweenRef.current?.pause()}
      onMouseLeave={() => tweenRef.current?.play()}
      className={cn("relative overflow-hidden select-none", className)}
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#F6F1EA] dark:from-[#061920] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#F6F1EA] dark:from-[#061920] to-transparent" />
      <div
        ref={trackRef}
        className={cn(
          "flex w-max items-center gap-6",
          isLowPower && !reducedMotion && "animate-marquee"
        )}
      >
        <div className="flex shrink-0 items-center gap-6">{children}</div>
        <div
          ref={cloneRef}
          className="flex shrink-0 items-center gap-6"
          aria-hidden="true"
        >
          {children}
        </div>
      </div>
    </div>
  );
}
