"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { Lock, LogIn, Mail, ShieldCheck, UserCheck } from "lucide-react";

export default function PortalLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setLoading(false);

    if (res?.error) {
      toast.error("Invalid email or password.");
      return;
    }

    toast.success("Welcome back to AuraCare!");
    if (email.toLowerCase().includes("admin")) {
      router.push("/admin");
    } else {
      router.push("/portal");
    }
    router.refresh();
  };

  return (
    <div className="py-16 sm:py-24 px-4">
      <div className="mx-auto max-w-md rounded-4xl glass-card p-8 sm:p-10 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B3C49] dark:bg-[#3DDBB5] text-white dark:text-[#061920]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="font-serif text-3xl font-semibold">
            AuraCare Portal Sign In
          </h1>
          <p className="text-xs text-[#445B63] dark:text-[#9CB8C0]">
            Access appointments, lab reports, insurance claims & invoices.
          </p>
        </div>

        {/* Demo Quick-Fill Credentials */}
        <div className="rounded-2xl bg-[#3DDBB5]/15 p-3.5 text-xs space-y-2 border border-[#3DDBB5]/30">
          <p className="font-bold text-[#0B3C49] dark:text-[#3DDBB5]">
            Quick Demo Accounts:
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail("patient@auracare.health");
                setPassword("Patient@123");
              }}
              className="inline-flex items-center gap-1 rounded-full bg-white dark:bg-[#061920] px-3 py-1.5 font-semibold shadow-sm"
            >
              <UserCheck className="h-3.5 w-3.5 text-[#24B391]" /> Fill Patient Demo
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail("admin@auracare.health");
                setPassword("Admin@123");
              }}
              className="inline-flex items-center gap-1 rounded-full bg-[#0B3C49] text-white px-3 py-1.5 font-semibold shadow-sm"
            >
              Fill Admin Demo
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase mb-1">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#445B63]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="patient@auracare.health"
                className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] pl-10 pr-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#445B63]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] pl-10 pr-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] py-3.5 text-sm font-bold text-white dark:text-[#061920] shadow-lg"
          >
            <LogIn className="h-4 w-4" />
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="text-center text-xs text-[#445B63] dark:text-[#9CB8C0]">
          New to AuraCare?{" "}
          <Link
            href="/portal/register"
            className="font-bold text-[#0B3C49] dark:text-[#3DDBB5] hover:underline"
          >
            Create a Patient Account
          </Link>
        </p>
      </div>
    </div>
  );
}
