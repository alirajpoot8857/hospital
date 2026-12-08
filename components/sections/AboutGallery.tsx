"use client";

import React, { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Expand, X } from "lucide-react";

const GALLERY = [
  {
    src: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80",
    title: "Biophilic Healing Atrium & Reception",
  },
  {
    src: "https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&w=1200&q=80",
    title: "Robotic Surgical Operating Theater",
  },
  {
    src: "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=1200&q=80",
    title: "3-Tesla Silent Wide-Bore MRI Suite",
  },
  {
    src: "https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&w=1200&q=80",
    title: "Private Family LDRP Birthing Suite",
  },
];

export function AboutGallery() {
  const [active, setActive] = useState<(typeof GALLERY)[0] | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {GALLERY.map((item) => (
          <button
            key={item.src}
            type="button"
            onClick={() => setActive(item)}
            className="group relative h-64 overflow-hidden rounded-3xl text-left shadow-md"
          >
            <Image
              src={item.src}
              alt={item.title}
              fill
              sizes="320px"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#061920]/85 via-transparent to-transparent" />
            <span className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/20 backdrop-blur-md text-white opacity-0 group-hover:opacity-100 transition-opacity">
              <Expand className="h-4 w-4" />
            </span>
            <p className="absolute bottom-4 left-4 right-4 text-sm font-semibold text-white">
              {item.title}
            </p>
          </button>
        ))}
      </div>

      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActive(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.92 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full overflow-hidden rounded-3xl bg-[#0B2933] shadow-2xl"
            >
              <div className="relative h-[60vh]">
                <Image
                  src={active.src}
                  alt={active.title}
                  fill
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() => setActive(null)}
                  aria-label="Close lightbox"
                  className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="p-5 text-white font-serif text-xl">
                {active.title}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
