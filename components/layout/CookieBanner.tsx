"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Cookie, ShieldCheck } from "lucide-react";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [managing, setManaging] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [functional, setFunctional] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("auracare-cookie-consent");
    if (!saved) setVisible(true);
  }, []);

  const savePrefs = (choice: "accepted" | "rejected" | "custom") => {
    localStorage.setItem(
      "auracare-cookie-consent",
      JSON.stringify({
        choice,
        essential: true,
        analytics: choice === "accepted" ? true : choice === "rejected" ? false : analytics,
        functional:
          choice === "accepted" ? true : choice === "rejected" ? false : functional,
        timestamp: new Date().toISOString(),
      })
    );
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 30 }}
          className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-[70] rounded-3xl border border-[#0B3C49]/15 dark:border-[#3DDBB5]/25 bg-white/95 dark:bg-[#0B2933]/95 backdrop-blur-xl p-5 shadow-2xl"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#3DDBB5]/20 text-[#0B3C49] dark:text-[#3DDBB5]">
              <Cookie className="h-5 w-5" />
            </div>
            <div className="space-y-2 text-xs">
              <p className="font-serif text-base font-semibold text-[#0A1A1F] dark:text-white">
                Cookie & Privacy Preferences
              </p>
              <p className="text-[#445B63] dark:text-[#9CB8C0] leading-relaxed">
                AuraCare uses strictly necessary session cookies for Patient Portal security plus optional analytics cookies.
              </p>
            </div>
          </div>

          {managing && (
            <div className="mt-4 space-y-2 rounded-2xl bg-[#F6F1EA] dark:bg-[#061920] p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#3DDBB5]" /> Essential Security
                </span>
                <span className="text-[#24B391] font-bold">Always On</span>
              </div>
              <label className="flex items-center justify-between cursor-pointer">
                <span>Performance & Care Analytics</span>
                <input
                  type="checkbox"
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                  className="accent-[#0B3C49]"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span>Region & Appointment Preferences</span>
                <input
                  type="checkbox"
                  checked={functional}
                  onChange={(e) => setFunctional(e.target.checked)}
                  className="accent-[#0B3C49]"
                />
              </label>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => savePrefs("accepted")}
              className="rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-4 py-2 text-xs font-bold text-white dark:text-[#061920]"
            >
              Accept All
            </button>
            <button
              type="button"
              onClick={() => savePrefs("rejected")}
              className="rounded-full border border-[#0B3C49]/20 dark:border-white/20 px-4 py-2 text-xs font-semibold"
            >
              Reject
            </button>
            {managing ? (
              <button
                type="button"
                onClick={() => savePrefs("custom")}
                className="rounded-full bg-[#3DDBB5]/20 px-4 py-2 text-xs font-bold text-[#0B3C49] dark:text-[#3DDBB5]"
              >
                Save Choices
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setManaging(true)}
                className="px-2 py-2 text-xs font-semibold text-[#445B63] dark:text-[#9CB8C0] hover:underline"
              >
                Manage
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
