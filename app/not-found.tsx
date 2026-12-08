"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Home, PhoneCall } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 py-20 text-center">
      {/* Flatlining ECG that attempts to restart */}
      <svg
        viewBox="0 0 460 110"
        className="w-72 sm:w-[420px] h-24 overflow-visible mb-6"
        fill="none"
      >
        <path
          d="M 0 60 L 64 60 L 78 24 L 94 86 L 110 14 L 126 78 L 140 60 L 230 60 L 240 44 L 250 68 L 260 60 L 460 60"
          stroke="#FF7A6B"
          strokeOpacity="0.18"
          strokeWidth="3"
        />
        <motion.path
          d="M 0 60 L 64 60 L 78 24 L 94 86 L 110 14 L 126 78 L 140 60 L 230 60 L 240 44 L 250 68 L 260 60 L 460 60"
          stroke="#FF7A6B"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: [0, 0.56, 0.56, 1] }}
          transition={{
            duration: 3.4,
            repeat: Infinity,
            repeatDelay: 1.1,
            ease: "easeInOut",
          }}
        />
        <motion.circle
          cx="460"
          cy="60"
          r="5"
          fill="#FF7A6B"
          animate={{ opacity: [1, 0.2, 1] }}
          transition={{ duration: 1.2, repeat: Infinity }}
        />
      </svg>

      <span className="rounded-full bg-[#FF7A6B]/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#E55A4B] dark:text-[#FF7A6B]">
        Error 404 • Signal Lost
      </span>

      <h1 className="mt-4 font-serif text-4xl sm:text-6xl font-semibold text-[#0A1A1F] dark:text-white">
        This Page Flatlined.
      </h1>
      <p className="mt-3 max-w-md text-sm sm:text-base text-[#445B63] dark:text-[#9CB8C0]">
        Don’t worry—our care team is standing by. Let’s take you home or connect you with 24/7 emergency dispatch.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-6 py-3.5 text-sm font-bold text-white dark:text-[#061920]"
        >
          <Home className="h-4 w-4" /> Take me home
        </Link>
        <Link
          href="/emergency"
          className="inline-flex items-center gap-2 rounded-full border border-[#FF7A6B] px-6 py-3.5 text-sm font-bold text-[#E55A4B] dark:text-[#FF7A6B]"
        >
          <PhoneCall className="h-4 w-4" /> 24/7 Emergency
        </Link>
      </div>
    </div>
  );
}
