import React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import { RevealText } from "@/components/ui/RevealText";
import { BlogListClient } from "@/components/sections/BlogListClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Health Blog & Wellness Tips",
  description:
    "Physician-authored preventive cardiology, neurology, maternity, and insurance guides.",
};

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    orderBy: { publishedAt: "desc" },
  });

  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#24B391] dark:text-[#3DDBB5]">
            AuraCare Medical Journal
          </span>
          <RevealText
            text="Evidence-Backed Guidance for Everyday Vitality."
            as="h1"
            immediate
            className="mt-3 font-serif text-4xl sm:text-6xl font-semibold text-[#0A1A1F] dark:text-white"
          />
        </div>

        <BlogListClient
          posts={posts.map((p) => ({
            id: p.id,
            slug: p.slug,
            title: p.title,
            excerpt: p.excerpt,
            category: p.category,
            authorName: p.authorName,
            image: p.image,
            readTimeMins: p.readTimeMins,
            tags: safeJsonParse<string[]>(p.tags, []),
          }))}
        />
      </div>
    </div>
  );
}
