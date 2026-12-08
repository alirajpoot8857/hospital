"use client";

import React, { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLowPower } from "@/hooks/useLowPower";

interface MagneticButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  strength?: number;
  withArrow?: boolean;
  className?: string;
}

export function MagneticButton({
  children,
  strength = 0.25,
  withArrow = false,
  className,
  onClick,
  ...props
}: MagneticButtonProps) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const { isLowPower } = useLowPower();
  const [ripple, setRipple] = useState<{ x: number; y: number; key: number } | null>(
    null
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isLowPower || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * strength;
    const y = (e.clientY - rect.top - rect.height / 2) * strength;
    btnRef.current.style.willChange = "transform";
    btnRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  };

  const handleMouseLeave = () => {
    if (!btnRef.current) return;
    btnRef.current.style.transform = "translate3d(0px, 0px, 0)";
    btnRef.current.style.willChange = "auto";
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!isLowPower && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      setRipple({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        key: Date.now(),
      });
    }
    onClick?.(e);
  };

  return (
    <button
      ref={btnRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      data-cursor="magnetic"
      className={cn(
        "group relative inline-flex items-center justify-center overflow-hidden transition-transform duration-300 ease-out",
        className
      )}
      {...props}
    >
      {/* Shine sweep on hover (GPU transform only) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-full group-hover:translate-x-[340%] transition-transform duration-700 ease-out"
      />

      {/* Click ripple */}
      {ripple && (
        <span
          key={ripple.key}
          aria-hidden="true"
          style={{ left: ripple.x - 16, top: ripple.y - 16 }}
          onAnimationEnd={() => setRipple(null)}
          className="pointer-events-none absolute h-8 w-8 rounded-full bg-white/40 animate-btn-ripple"
        />
      )}

      <span className="relative inline-flex items-center">
        {children}
        {withArrow && (
          <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        )}
      </span>
    </button>
  );
}
