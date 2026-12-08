import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/sections/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/portal/login");
  }

  const user = session.user as { name?: string | null; role?: string };
  if (user.role !== "ADMIN") {
    return (
      <div className="py-24 px-4 text-center max-w-lg mx-auto space-y-4">
        <h1 className="font-serif text-4xl font-semibold">Admin Access Required</h1>
        <p className="text-sm text-[#445B63] dark:text-[#9CB8C0]">
          This area is restricted to authorized AuraCare Hospital administrators. Sign in with the Admin demo account (`admin@auracare.health`).
        </p>
        <Link
          href="/portal"
          className="inline-block rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-6 py-3 text-sm font-bold text-white dark:text-[#061920]"
        >
          Return to Patient Portal
        </Link>
      </div>
    );
  }

  return <AdminDashboardClient adminName={user.name || "Administrator"} />;
}
