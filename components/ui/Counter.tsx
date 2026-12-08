"use client";

import React, { useEffect, useRef, useState } from "react";
import { useLowPower } from "@/hooks/useLowPower";

interface CounterProps {
  end: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
}

export function Counter({
  end,
  suffix = "",
  prefix = "",
  decimals = 0,
  duration = 1.8,
  className,
}: CounterProps) {
  const elRef = useRef<HTMLSpanElement>(null);
  const suffixRef = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState<string>(
    `${prefix}${end.toLocaleString(undefined, { maximumFractionDigits: decimals })}`
  );
  const { reducedMotion } = useLowPower();

  useEffect(() => {
    if (reducedMotion || !elRef.current) return;
    let cancelled = false;
    let ctx: { revert: () => void } | undefined;

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ default: gsap }, { ScrollTrigger }]) => {
        if (cancelled || !elRef.current) return;
        gsap.registerPlugin(ScrollTrigger);
        const obj = { val: 0 };

        ctx = gsap.context(() => {
          gsap.to(obj, {
            val: end,
            duration,
            ease: "power3.out",
            scrollTrigger: {
              trigger: elRef.current,
              start: "top 88%",
              once: true,
            },
            onUpdate: () => {
              const formatted =
                decimals > 0
                  ? obj.val.toFixed(decimals)
                  : Math.round(obj.val).toLocaleString();
              setDisplay(`${prefix}${formatted}`);
            },
            onComplete: () => {
              if (suffixRef.current) {
                gsap.fromTo(
                  suffixRef.current,
                  { scale: 1.45, y: -4 },
                  { scale: 1, y: 0, duration: 0.4, ease: "back.out(2)" }
                );
              }
            },
          });
        }, elRef);
      }
    );

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [end, prefix, decimals, duration, reducedMotion]);

  return (
    <span ref={elRef} className={className}>
      {display}
      {suffix && (
        <span ref={suffixRef} className="inline-block">
          {suffix}
        </span>
      )}
    </span>
  );
}
