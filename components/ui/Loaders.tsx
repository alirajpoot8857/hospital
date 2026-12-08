"use client";

import React from "react";
import { motion } from "framer-motion";

export function HeartbeatLoader({ label = "Loading clinical records..." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3">
      <svg viewBox="0 0 180 56" className="w-40 h-12" fill="none">
        <motion.path
          d="M 0 28 L 42 28 L 54 12 L 66 44 L 78 6 L 90 42 L 102 28 L 180 28"
          stroke="#3DDBB5"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0.4 }}
          animate={{ pathLength: [0, 1], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        />
      </svg>
      <p className="text-xs font-semibold tracking-wide text-[#445B63] dark:text-[#9CB8C0]">
        {label}
      </p>
    </div>
  );
}

export function CardSkeletonGrid({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="h-44 rounded-3xl glass-card p-6 space-y-4 skeleton-shimmer"
        >
          <div className="h-3 w-28 rounded-full bg-[#0B3C49]/15 dark:bg-white/15" />
          <div className="h-6 w-2/3 rounded-full bg-[#0B3C49]/15 dark:bg-white/15" />
          <div className="h-4 w-1/2 rounded-full bg-[#0B3C49]/10 dark:bg-white/10" />
        </div>
      ))}
    </div>
  );
}
