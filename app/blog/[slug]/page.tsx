import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarCheck, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import { RevealText } from "@/components/ui/RevealText";
import { ShareButtons } from "@/components/ui/ShareButtons";

export const dynamic = "force-dynamic";

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) notFound();

  const tags = safeJsonParse<string[]>(post.tags, []);
  const paragraphs = post.content.split("\n\n");

  return (
    <article className="py-14 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B3C49] dark:text-[#3DDBB5] hover:underline mb-8"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Health Journal
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3 text-xs font-semibold">
            <span className="rounded-full bg-[#3DDBB5]/20 px-3.5 py-1 text-[#0B3C49] dark:text-[#3DDBB5]">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1 text-[#445B63] dark:text-[#9CB8C0]">
              <Clock className="h-3.5 w-3.5" /> {post.readTimeMins} min read
            </span>
          </div>
          <ShareButtons title={post.title} />
        </div>

        <RevealText
          text={post.title}
          as="h1"
          immediate
          className="font-serif text-3xl sm:text-5xl font-semibold text-[#0A1A1F] dark:text-white"
        />

        <p className="mt-4 text-sm font-medium text-[#445B63] dark:text-[#9CB8C0]">
          Written by <strong className="text-[#0A1A1F] dark:text-white">{post.authorName}</strong> • {post.authorRole}
        </p>

        <div className="relative mt-8 h-72 sm:h-[420px] overflow-hidden rounded-4xl shadow-xl">
          <Image
            src={post.image}
            alt={post.title}
            fill
            sizes="900px"
            className="object-cover"
          />
        </div>

        <div className="mt-10 space-y-6 text-base sm:text-lg leading-relaxed text-[#0A1A1F]/90 dark:text-white/90">
          <p className="font-medium text-lg sm:text-xl text-[#0B3C49] dark:text-[#3DDBB5]">
            {post.excerpt}
          </p>
          {paragraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-2">
          {tags.map((t) => (
            <span
              key={t}
              className="rounded-full glass-card px-4 py-1.5 text-xs font-semibold"
            >
              #{t}
            </span>
          ))}
        </div>

        <div className="mt-12 rounded-3xl bg-[#0B3C49] text-white p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h2 className="font-serif text-2xl font-semibold">
              Have questions about this topic?
            </h2>
            <p className="text-sm text-white/80 mt-1">
              Consult an AuraCare specialist in person or via video telemedicine.
            </p>
          </div>
          <Link
            href="/book"
            className="inline-flex items-center gap-2 rounded-full bg-[#3DDBB5] px-6 py-3 text-sm font-bold text-[#061920] shrink-0"
          >
            <CalendarCheck className="h-4 w-4" /> Book Appointment
          </Link>
        </div>
      </div>
    </article>
  );
}
