import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatRegionalCurrency, type RegionCode } from "@/lib/region";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(
  amountUSD: number,
  region: RegionCode = "US"
): string {
  return formatRegionalCurrency(amountUSD, region);
}

export function safeJsonParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function generateReferenceCode(prefix = "AC"): string {
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${num}-${rand}`;
}
