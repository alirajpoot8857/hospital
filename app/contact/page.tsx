"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { RevealText } from "@/components/ui/RevealText";
import { useApp } from "@/hooks/useAppContext";

const ContactFormSchema = z.object({
  branchId: z.string().min(1),
  name: z.string().min(2, "Please enter your full name"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(7, "Please enter a valid phone number"),
  subject: z.string().min(3, "Please enter a subject"),
  message: z.string().min(10, "Message must be at least 10 characters"),
  privacyConsent: z.literal(true, {
    errorMap: () => ({ message: "Please accept the privacy notice" }),
  }),
});

type ContactFormValues = z.infer<typeof ContactFormSchema>;

export default function ContactPage() {
  const { region, regionConfig } = useApp();
  const [opdOpen, setOpdOpen] = useState(true);
  const [selectedBranchId, setSelectedBranchId] = useState(
    regionConfig.branches[0].id
  );

  useEffect(() => {
    setSelectedBranchId(regionConfig.branches[0].id);
  }, [regionConfig.branches]);

  useEffect(() => {
    const now = new Date();
    const hour = now.getHours();
    const day = now.getDay();
    setOpdOpen(day !== 0 && hour >= 8 && hour < 20);
  }, []);

  const activeBranch =
    regionConfig.branches.find((b) => b.id === selectedBranchId) ||
    regionConfig.branches[0];

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(ContactFormSchema),
    defaultValues: {
      branchId: activeBranch.id,
      privacyConsent: true as never,
    },
  });

  useEffect(() => {
    setValue("branchId", activeBranch.id);
  }, [activeBranch.id, setValue]);

  const onSubmit = async (values: ContactFormValues) => {
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          type: "CONTACT",
          metadata: { region, branch: activeBranch.name },
        }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success("Message sent! Our care desk has emailed your confirmation.");
      reset({ branchId: activeBranch.id, privacyConsent: true as never });
    } catch {
      toast.error(`Could not send message. Please call ${regionConfig.phone}.`);
    }
  };

  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#24B391] dark:text-[#3DDBB5]">
              Reach Our {region} Care Desk
            </span>
            <RevealText
              text="We’re Here Every Hour, Every Day."
              as="h1"
              immediate
              className="mt-3 font-serif text-4xl sm:text-6xl font-semibold text-[#0A1A1F] dark:text-white"
            />
          </div>

          <div className="rounded-3xl glass-card px-5 py-4 flex items-center gap-3 self-start">
            <span className="relative flex h-3 w-3">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  opdOpen ? "bg-[#3DDBB5]" : "bg-[#FF7A6B]"
                }`}
              />
              <span
                className={`relative inline-flex rounded-full h-3 w-3 ${
                  opdOpen ? "bg-[#3DDBB5]" : "bg-[#FF7A6B]"
                }`}
              />
            </span>
            <div className="text-xs">
              <p className="font-bold">
                OPD Clinics: {opdOpen ? "Open Now" : "Closed (Reopens 8:00 AM)"}
              </p>
              <p className="text-[#445B63] dark:text-[#9CB8C0]">
                Emergency: Open 24/7 (Dial {regionConfig.emergencyNumber})
              </p>
            </div>
          </div>
        </div>

        {/* Branch Selector */}
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#445B63] dark:text-[#9CB8C0]">
            Select {region} Campus:
          </span>
          {regionConfig.branches.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setSelectedBranchId(b.id)}
              className={`rounded-full px-5 py-2 text-xs font-semibold transition-colors ${
                b.id === activeBranch.id
                  ? "bg-[#0B3C49] text-white dark:bg-[#3DDBB5] dark:text-[#061920]"
                  : "glass-card"
              }`}
            >
              {b.city}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="lg:col-span-7 rounded-4xl glass-card p-6 sm:p-10 space-y-5 shadow-lg"
          >
            <h2 className="font-serif text-3xl font-semibold">
              Message {activeBranch.city} Desk
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase mb-1.5">
                  Full Name
                </label>
                <input
                  {...register("name")}
                  placeholder="Claire Bennett"
                  className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15 focus:outline-none focus:border-[#3DDBB5]"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-[#E55A4B]">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase mb-1.5">
                  Phone Number
                </label>
                <input
                  {...register("phone")}
                  placeholder={regionConfig.phonePlaceholder}
                  className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15 focus:outline-none focus:border-[#3DDBB5]"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-[#E55A4B]">{errors.phone.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase mb-1.5">
                  Email Address
                </label>
                <input
                  {...register("email")}
                  type="email"
                  placeholder="you@example.com"
                  className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15 focus:outline-none focus:border-[#3DDBB5]"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-[#E55A4B]">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase mb-1.5">
                  Subject
                </label>
                <input
                  {...register("subject")}
                  placeholder="Appointment / Insurance / Feedback"
                  className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15 focus:outline-none focus:border-[#3DDBB5]"
                />
                {errors.subject && (
                  <p className="mt-1 text-xs text-[#E55A4B]">{errors.subject.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase mb-1.5">
                How Can We Help?
              </label>
              <textarea
                {...register("message")}
                rows={4}
                placeholder="Share details of your inquiry..."
                className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] px-4 py-3 text-sm border border-[#0B3C49]/15 dark:border-white/15 focus:outline-none focus:border-[#3DDBB5]"
              />
              {errors.message && (
                <p className="mt-1 text-xs text-[#E55A4B]">{errors.message.message}</p>
              )}
            </div>

            {/* Regional Privacy Consent */}
            <div className="rounded-2xl bg-[#0B3C49]/5 dark:bg-white/5 p-4 border border-[#0B3C49]/10 dark:border-white/10">
              <p className="text-xs font-bold text-[#0B3C49] dark:text-[#3DDBB5] mb-1">
                {regionConfig.privacyTitle}
              </p>
              <label className="flex items-start gap-2.5 text-xs text-[#445B63] dark:text-[#9CB8C0] cursor-pointer">
                <input
                  type="checkbox"
                  {...register("privacyConsent")}
                  className="mt-0.5 accent-[#0B3C49]"
                />
                <span>{regionConfig.privacyNotice}</span>
              </label>
              {errors.privacyConsent && (
                <p className="mt-1 text-xs text-[#E55A4B]">
                  {errors.privacyConsent.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-7 py-3.5 text-sm font-bold text-white dark:text-[#061920] hover:opacity-90 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {isSubmitting ? "Sending..." : "Send Message"}
            </button>
          </form>

          {/* Interactive Map & Direct Info */}
          <div className="lg:col-span-5 space-y-6">
            <div className="overflow-hidden rounded-4xl glass-card shadow-lg">
              <iframe
                key={activeBranch.id}
                title={`AuraCare ${activeBranch.city} Interactive Campus Map`}
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(
                  activeBranch.mapBbox
                )}&layer=mapnik`}
                className="h-72 w-full border-0"
                loading="lazy"
              />
              <div className="p-6 space-y-3 text-sm">
                <p className="font-serif text-lg font-semibold">
                  {activeBranch.name}
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-[#FF7A6B]" />
                  <strong>Campus Line:</strong> {activeBranch.phone}
                </p>
                <p className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-[#3DDBB5]" />
                  <strong>Care Desk:</strong> {regionConfig.email}
                </p>
                <p className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-[#3DDBB5]" />
                  <strong>Hours:</strong> {activeBranch.hours}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Regional Branches */}
        <div>
          <h2 className="font-serif text-3xl font-semibold mb-6">
            AuraCare {region} Campuses
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {regionConfig.branches.map((b) => (
              <div key={b.id} className="rounded-3xl glass-card p-6 space-y-3">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#3DDBB5]/20 px-3 py-1 text-xs font-semibold text-[#0B3C49] dark:text-[#3DDBB5]">
                  {b.emergencyMins}
                </span>
                <h3 className="font-serif text-xl font-semibold">{b.name}</h3>
                <p className="flex items-start gap-2 text-sm text-[#445B63] dark:text-[#9CB8C0]">
                  <MapPin className="h-4 w-4 text-[#3DDBB5] mt-0.5 shrink-0" />
                  {b.address}
                </p>
                <p className="text-xs font-medium">{b.hours}</p>
                <p className="text-sm font-bold text-[#0B3C49] dark:text-[#3DDBB5]">
                  {b.phone}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
