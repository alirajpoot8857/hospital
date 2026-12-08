"use client";

import React from "react";
import { useApp } from "@/hooks/useAppContext";
import { formatCurrency } from "@/lib/utils";

export function RegionalPrice({
  amountUSD,
  className,
}: {
  amountUSD: number;
  className?: string;
}) {
  const { region } = useApp();
  return <span className={className}>{formatCurrency(amountUSD, region)}</span>;
}
