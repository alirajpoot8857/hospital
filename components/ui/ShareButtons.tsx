"use client";

import React from "react";
import { toast } from "sonner";
import { Copy, Share2 } from "lucide-react";

export function ShareButtons({ title }: { title: string }) {
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Article link copied to clipboard!");
    } catch {
      toast.error("Unable to copy link");
    }
  };

  const nativeShare = async () => {
    if (navigator.share) {
      await navigator.share({ title, url: window.location.href });
    } else {
      await copyLink();
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={copyLink}
        className="inline-flex items-center gap-1.5 rounded-full glass-card px-4 py-2 text-xs font-semibold hover:border-[#3DDBB5]"
      >
        <Copy className="h-3.5 w-3.5" /> Copy Link
      </button>
      <button
        type="button"
        onClick={nativeShare}
        className="inline-flex items-center gap-1.5 rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-4 py-2 text-xs font-semibold text-white dark:text-[#061920]"
      >
        <Share2 className="h-3.5 w-3.5" /> Share
      </button>
    </div>
  );
}
