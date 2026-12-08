"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { UserPlus } from "lucide-react";
import { useApp } from "@/hooks/useAppContext";

export default function PortalRegisterPage() {
  const router = useRouter();
  const { regionConfig } = useApp();
  const [privacyConsent, setPrivacyConsent] = useState(true);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    gender: "Female",
    age: "28",
  });
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!privacyConsent) {
      toast.error("Please accept the privacy notice to register.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Registration failed");
        setLoading(false);
        return;
      }

      await signIn("credentials", {
        email: form.email,
        password: form.password,
        redirect: false,
      });
      toast.success("Account created! Welcome to AuraCare Portal.");
      router.push("/portal");
      router.refresh();
    } catch {
      toast.error("Unable to register right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-16 sm:py-24 px-4">
      <div className="mx-auto max-w-md rounded-4xl glass-card p-8 sm:p-10 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#3DDBB5] text-[#061920]">
            <UserPlus className="h-6 w-6" />
          </div>
          <h1 className="font-serif text-3xl font-semibold">
            Patient Registration
          </h1>
          <p className="text-xs text-[#445B63] dark:text-[#9CB8C0]">
            Manage appointments, insurance policies, claims & reports online.
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-3.5">
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Full Name"
            className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
          />
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Email Address"
            className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
          />
          <input
            required
            type="password"
            minLength={6}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Password (min 6 characters)"
            className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="Phone"
              className="col-span-3 sm:col-span-1 rounded-2xl bg-white/80 dark:bg-[#061920] px-3 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
            />
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className="rounded-2xl bg-white/80 dark:bg-[#061920] px-3 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
            >
              <option>Female</option>
              <option>Male</option>
              <option>Other</option>
            </select>
            <input
              type="number"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
              placeholder="Age"
              className="rounded-2xl bg-white/80 dark:bg-[#061920] px-3 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[#445B63] dark:text-[#9CB8C0] cursor-pointer">
            <input
              type="checkbox"
              checked={privacyConsent}
              onChange={(e) => setPrivacyConsent(e.target.checked)}
              className="mt-0.5 accent-[#0B3C49]"
            />
            <span>{regionConfig.privacyNotice}</span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] py-3.5 text-sm font-bold text-white dark:text-[#061920]"
          >
            {loading ? "Creating account..." : "Register & Enter Portal"}
          </button>
        </form>

        <p className="text-center text-xs text-[#445B63] dark:text-[#9CB8C0]">
          Already registered?{" "}
          <Link
            href="/portal/login"
            className="font-bold text-[#0B3C49] dark:text-[#3DDBB5] hover:underline"
          >
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
