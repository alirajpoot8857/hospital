"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock, PhoneCall, Siren } from "lucide-react";
import { RevealText } from "@/components/ui/RevealText";
import { ImageReveal } from "@/components/ui/ImageReveal";
import { useApp } from "@/hooks/useAppContext";

export interface BlogSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  authorName: string;
  image: string;
  readTimeMins: number;
}

export function LatestBlogSection({ posts }: { posts: BlogSummary[] }) {
  return (
    <section className="cv-auto py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#0F6E5A] dark:text-[#3DDBB5]">
              Medical Journal & Wellness
            </span>
            <RevealText
              text="Latest Insights From Our Physicians"
              as="h2"
              className="mt-2 font-serif text-3xl sm:text-5xl font-semibold text-[#0A1A1F] dark:text-white"
            />
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B3C49] dark:text-[#3DDBB5] hover:underline"
          >
            Read All Articles <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group rounded-3xl glass-card overflow-hidden shadow-sm hover:shadow-xl transition-shadow flex flex-col"
            >
              <ImageReveal className="relative h-52 w-full rounded-none">
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  sizes="400px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </ImageReveal>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs text-[#0F6E5A] dark:text-[#3DDBB5] font-semibold">
                    <span>{post.category}</span>
                    <span className="inline-flex items-center gap-1 text-[#445B63] dark:text-[#9CB8C0]">
                      <Clock className="h-3.5 w-3.5" /> {post.readTimeMins} min
                    </span>
                  </div>
                  <h3 className="mt-3 font-serif text-xl font-semibold text-[#0A1A1F] dark:text-white group-hover:text-[#24B391] dark:group-hover:text-[#3DDBB5] transition-colors">
                    {post.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#445B63] dark:text-[#9CB8C0] line-clamp-2">
                    {post.excerpt}
                  </p>
                </div>
                <p className="mt-4 pt-3 border-t border-[#0B3C49]/10 dark:border-white/10 text-xs font-medium text-[#445B63] dark:text-[#9CB8C0]">
                  By {post.authorName}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function EmergencyBanner() {
  const { region, regionConfig } = useApp();

  return (
    <section className="cv-auto pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-4xl bg-gradient-to-r from-[#FF7A6B] via-[#E55A4B] to-[#0B3C49] p-8 sm:p-12 text-white shadow-2xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="flex items-start gap-4">
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md">
              <span className="animate-ping absolute inset-0 rounded-2xl bg-white/30" />
              <Siren className="relative h-7 w-7" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-white/90">
                24/7 Level-1 Trauma & Cardiac ER
              </span>
              <h2 className="mt-1 font-serif text-2xl sm:text-4xl font-semibold">
                Every Second Counts. Dispatch Ready Now.
              </h2>
              <p className="mt-1.5 text-sm text-white/85 max-w-xl">
                {region === "US"
                  ? "Immediate emergency triage across Manhattan & Houston. For life-threatening emergencies, dial 911."
                  : "Immediate urgent care triage across London & Manchester. For life-threatening emergencies, dial 999."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={`tel:${regionConfig.emergencyNumber}`}
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-bold text-[#0A1A1F] shadow-lg hover:scale-105 transition-transform"
            >
              <PhoneCall className="h-4 w-4 text-[#E55A4B]" />
              Call {regionConfig.emergencyNumber} / {regionConfig.phone}
            </a>
            <Link
              href="/emergency"
              className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
            >
              Emergency & Transport →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
