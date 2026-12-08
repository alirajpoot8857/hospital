"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useLowPower } from "@/hooks/useLowPower";

function formatRouteTitle(pathname: string): string {
  if (pathname === "/") return "AuraCare Home";
  const seg = pathname.split("/").filter(Boolean)[0] || "AuraCare";
  return seg
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { reducedMotion, isLowPower } = useLowPower();
  const [curtainTitle, setCurtainTitle] = useState<string | null>(null);
  const firstMount = useRef(true);

  useEffect(() => {
    if (firstMount.current) {
      firstMount.current = false;
      return;
    }

    if (!isLowPower && !reducedMotion) {
      import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
        setTimeout(() => ScrollTrigger.refresh(), 120);
      });
    }

    if (reducedMotion || isLowPower) return;

    setCurtainTitle(formatRouteTitle(pathname || "/"));
    const hideId = setTimeout(() => setCurtainTitle(null), 500);
    return () => clearTimeout(hideId);
  }, [pathname, reducedMotion, isLowPower]);

  if (reducedMotion || isLowPower) {
    return <>{children}</>;
  }

  return (
    <>
      <AnimatePresence>
        {curtainTitle && (
          <motion.div
            key={`curtain-${pathname}`}
            initial={{ y: "100%" }}
            animate={{ y: "0%" }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.32, ease: [0.76, 0, 0.24, 1] }}
            className="pointer-events-none fixed inset-0 z-[85] flex items-center justify-center bg-[#0B3C49] text-white"
          >
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#3DDBB5]"
            >
              {curtainTitle}
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </>
  );
}
