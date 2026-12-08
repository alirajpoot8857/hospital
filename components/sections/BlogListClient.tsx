"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Clock, Search } from "lucide-react";

export interface BlogItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  authorName: string;
  image: string;
  readTimeMins: number;
  tags: string[];
}

export function BlogListClient({ posts }: { posts: BlogItem[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(posts.map((p) => p.category)))],
    [posts]
  );

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      const q = search.trim().toLowerCase();
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.excerpt.toLowerCase().includes(q) &&
        !p.tags.some((t) => t.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [posts, category, search]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                category === cat
                  ? "bg-[#0B3C49] text-white dark:bg-[#3DDBB5] dark:text-[#061920]"
                  : "glass-card text-[#0A1A1F] dark:text-white hover:border-[#3DDBB5]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#445B63]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search health articles..."
            className="w-full rounded-full glass-card pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#3DDBB5]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((post) => (
          <Link
            key={post.id}
            href={`/blog/${post.slug}`}
            className="group rounded-3xl glass-card overflow-hidden shadow-sm hover:shadow-xl transition-shadow flex flex-col justify-between"
          >
            <div>
              <div className="relative h-56 overflow-hidden">
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  sizes="400px"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-6 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#24B391] dark:text-[#3DDBB5]">
                    {post.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#445B63] dark:text-[#9CB8C0]">
                    <Clock className="h-3.5 w-3.5" /> {post.readTimeMins} min read
                  </span>
                </div>
                <h2 className="font-serif text-2xl font-semibold text-[#0A1A1F] dark:text-white group-hover:text-[#24B391] dark:group-hover:text-[#3DDBB5] transition-colors">
                  {post.title}
                </h2>
                <p className="text-sm text-[#445B63] dark:text-[#9CB8C0] line-clamp-3">
                  {post.excerpt}
                </p>
              </div>
            </div>
            <div className="px-6 pb-6 pt-3 border-t border-[#0B3C49]/10 dark:border-white/10 flex items-center justify-between text-xs text-[#445B63] dark:text-[#9CB8C0]">
              <span>By {post.authorName}</span>
              <span className="font-semibold text-[#0B3C49] dark:text-[#3DDBB5]">
                Read →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
