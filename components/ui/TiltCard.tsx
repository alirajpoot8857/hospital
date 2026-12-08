"use client";

import React, { useRef } from "react";
import { cn } from "@/lib/utils";
import { useLowPower } from "@/hooks/useLowPower";
import { useApp } from "@/hooks/useAppContext";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  cursorLabel?: string;
  maxTilt?: number;
}

export function TiltCard({
  children,
  className,
  cursorLabel = "",
  maxTilt = 6,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const { isLowPower } = useLowPower();
  const { setCursorText } = useApp();

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isLowPower || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    const px = relX / rect.width;
    const py = relY / rect.height;
    const rotateY = (px - 0.5) * maxTilt * 2;
    const rotateX = (0.5 - py) * maxTilt * 2;

    cardRef.current.style.willChange = "transform";
    cardRef.current.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(
      2
    )}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.01, 1.01, 1.01)`;

    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = "1";
      spotlightRef.current.style.background = `radial-gradient(360px circle at ${relX.toFixed(
        0
      )}px ${relY.toFixed(0)}px, rgba(61, 219, 181, 0.16), transparent 65%)`;
    }
  };

  const handleMouseEnter = () => {
    if (cursorLabel && !isLowPower) setCursorText(cursorLabel);
  };

  const handleMouseLeave = () => {
    if (cursorLabel) setCursorText("");
    if (cardRef.current) {
      cardRef.current.style.transform =
        "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
      cardRef.current.style.willChange = "auto";
    }
    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = "0";
    }
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "group relative rounded-3xl transition-transform duration-300 ease-out",
        className
      )}
    >
      {/* Subtle animated gradient border glow on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[1px] rounded-3xl bg-gradient-to-br from-[#3DDBB5]/50 via-transparent to-[#FF7A6B]/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"
      />
      {/* Cursor-following spotlight */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 rounded-3xl opacity-0 transition-opacity duration-300"
      />
      {children}
    </div>
  );
}
