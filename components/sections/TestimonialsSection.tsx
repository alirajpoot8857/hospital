"use client";

import React, { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Play, Quote, Star, X } from "lucide-react";
import { TESTIMONIALS } from "@/data/hospital-data";
import { RevealText } from "@/components/ui/RevealText";

export function TestimonialsSection() {
  const [selected, setSelected] = useState<(typeof TESTIMONIALS)[0] | null>(null);

  return (
    <section className="cv-auto py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#0F6E5A] dark:text-[#3DDBB5]">
              Real Patient Stories
            </span>
            <RevealText
              text="Voices of Recovery & Gratitude"
              as="h2"
              className="mt-2 font-serif text-3xl sm:text-5xl font-semibold text-[#0A1A1F] dark:text-white"
            />
          </div>
          <p className="text-sm text-[#445B63] dark:text-[#9CB8C0] max-w-sm">
            Verified patient experiences across Cardiology, Maternity, Pediatrics, and Orthopedic recovery.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {TESTIMONIALS.slice(0, 4).map((item) => (
            <div
              key={item.id}
              className="group relative overflow-hidden rounded-3xl glass-card shadow-md flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1"
            >
              <div className="relative h-56 overflow-hidden">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="320px"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#061920] via-[#061920]/20 to-transparent" />
                <button
                  type="button"
                  onClick={() => setSelected(item)}
                  aria-label={`Play story from ${item.name}`}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-[#3DDBB5] text-[#061920] shadow-xl group-hover:scale-110 transition-transform"
                >
                  <Play className="h-5 w-5 ml-0.5 fill-current" />
                </button>
                <span className="absolute bottom-3 left-4 rounded-full bg-white/15 backdrop-blur-md px-3 py-1 text-[11px] font-semibold text-white">
                  {item.department} • {item.duration}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <Quote className="h-5 w-5 text-[#3DDBB5] mb-2" />
                  <p className="text-sm text-[#0A1A1F]/85 dark:text-white/85 leading-relaxed line-clamp-4">
                    “{item.quote}”
                  </p>
                </div>
                <div className="pt-3 border-t border-[#0B3C49]/10 dark:border-white/10 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[#0A1A1F] dark:text-white">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#445B63] dark:text-[#9CB8C0]">
                      {item.role}
                    </p>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: item.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-3.5 w-3.5 fill-[#FF7A6B] text-[#FF7A6B]"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Story Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[85] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-lg w-full overflow-hidden rounded-3xl bg-white dark:bg-[#0B2933] shadow-2xl"
            >
              <div className="relative h-64 w-full">
                <Image
                  src={selected.image}
                  alt={selected.name}
                  fill
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white"
                  aria-label="Close patient story"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="p-6">
                <span className="rounded-full bg-[#3DDBB5]/20 px-3 py-1 text-xs font-semibold text-[#0B3C49] dark:text-[#3DDBB5]">
                  {selected.department} Recovery Story
                </span>
                <h3 className="mt-3 font-serif text-2xl font-semibold">
                  {selected.name}
                </h3>
                <p className="text-xs text-[#445B63] dark:text-[#9CB8C0]">
                  {selected.role}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[#0A1A1F]/85 dark:text-white/85">
                  “{selected.quote}”
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
