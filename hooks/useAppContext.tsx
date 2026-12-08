"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  detectBrowserRegion,
  REGIONS,
  type RegionCode,
  type RegionConfig,
} from "@/lib/region";

interface AppContextValue {
  theme: "light" | "dark";
  toggleTheme: (e?: React.MouseEvent<HTMLElement>) => void;
  region: RegionCode;
  setRegion: (r: RegionCode) => void;
  regionConfig: RegionConfig;
  cursorText: string;
  setCursorText: (text: string) => void;
  cursorMode: "default" | "hover" | "drag" | "card" | "text";
  setCursorMode: (mode: "default" | "hover" | "drag" | "card" | "text") => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [region, setRegionState] = useState<RegionCode>("US");
  const [cursorText, setCursorText] = useState("");
  const [cursorMode, setCursorMode] = useState<
    "default" | "hover" | "drag" | "card" | "text"
  >("default");

  useEffect(() => {
    const savedTheme = localStorage.getItem("auracare-theme") as
      | "light"
      | "dark"
      | null;
    if (savedTheme === "dark") {
      setTheme("dark");
      document.documentElement.classList.add("dark");
    }

    const savedRegion = localStorage.getItem("auracare-region") as RegionCode | null;
    if (savedRegion === "US" || savedRegion === "UK") {
      setRegionState(savedRegion);
    } else {
      setRegionState(detectBrowserRegion());
    }
  }, []);

  const applyTheme = (next: "light" | "dark") => {
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    localStorage.setItem("auracare-theme", next);
  };

  const toggleTheme = (e?: React.MouseEvent<HTMLElement>) => {
    const next = theme === "light" ? "dark" : "light";
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const docWithTransition = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };

    if (!docWithTransition.startViewTransition || reduced) {
      applyTheme(next);
      return;
    }

    const x = e?.clientX ?? window.innerWidth / 2;
    const y = e?.clientY ?? 28;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = docWithTransition.startViewTransition(() => {
      applyTheme(next);
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 520,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {
        // graceful fallback
      });
  };

  const setRegion = (r: RegionCode) => {
    setRegionState(r);
    localStorage.setItem("auracare-region", r);
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        region,
        setRegion,
        regionConfig: REGIONS[region],
        cursorText,
        setCursorText,
        cursorMode,
        setCursorMode,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
