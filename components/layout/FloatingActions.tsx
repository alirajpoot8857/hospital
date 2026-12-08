"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  MessageCircle,
  Send,
  X,
  Sparkles,
  Calendar,
  ShieldCheck,
  PhoneCall,
} from "lucide-react";
import { useApp } from "@/hooks/useAppContext";

interface ChatMsg {
  id: string;
  sender: "bot" | "user";
  text: string;
  cta?: { label: string; href: string };
}

export function FloatingActions() {
  const { region, regionConfig } = useApp();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: "welcome",
      sender: "bot",
      text: "Hello! I'm AuraBot, your 24/7 care assistant. Ask me about appointments, insurance coverage, reports, or emergency care.",
    },
  ]);

  const sendMessage = (text: string) => {
    const clean = text.trim();
    if (!clean) return;

    const userMsg: ChatMsg = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: clean,
    };

    const lower = clean.toLowerCase();
    let reply = `I can help you book a specialist, verify insurance coverage, download diagnostic reports, or connect with our 24/7 helpline (${regionConfig.phone}).`;
    let cta: ChatMsg["cta"] = { label: "Explore Departments", href: "/departments" };

    if (["book", "appointment", "doctor", "schedule", "slot"].some((k) => lower.includes(k))) {
      reply =
        "Book an in-clinic or telemedicine appointment in 60 seconds with live slot availability and insurance authorization.";
      cta = { label: "Book Appointment", href: "/book" };
    } else if (
      ["insurance", "coverage", "claim", "bupa", "axa", "aetna", "united", "medicare", "nhs"].some((k) =>
        lower.includes(k)
      )
    ) {
      reply =
        region === "US"
          ? "We accept UnitedHealthcare, Aetna, Cigna, Blue Cross Blue Shield, Humana, Kaiser-style HMO plans, Medicare, Medicaid & corporate plans."
          : "We accept Bupa, AXA Health, Aviva Health, Vitality Health, WPA, corporate plans, and NHS referral pathways.";
      cta = { label: "Check Insurance Coverage", href: "/insurance" };
    } else if (["emergency", "ambulance", "urgent", "trauma", "pain"].some((k) => lower.includes(k))) {
      reply = `Our 24/7 Emergency Wing is open right now. For life-threatening emergencies dial ${regionConfig.emergencyNumber}, or call ${regionConfig.phone} for rapid transport.`;
      cta = { label: "Emergency & Ambulance", href: "/emergency" };
    } else if (["report", "lab", "result", "invoice", "portal", "login"].some((k) => lower.includes(k))) {
      reply =
        "Sign in to the Patient Portal to download lab reports, view prescriptions, track claims, and pay invoices online.";
      cta = { label: "Open Patient Portal", href: "/portal" };
    }

    const botMsg: ChatMsg = {
      id: `b-${Date.now() + 1}`,
      sender: "bot",
      text: reply,
      cta,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");
  };

  const whatsappNum = region === "US" ? "18005550199" : "442079460921";

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.94 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="w-[330px] sm:w-[370px] overflow-hidden rounded-3xl border border-[#0B3C49]/15 dark:border-[#3DDBB5]/20 bg-white dark:bg-[#0B2933] shadow-2xl"
          >
            <div className="flex items-center justify-between bg-gradient-to-r from-[#0B3C49] to-[#16687D] px-5 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#3DDBB5] text-[#061920]">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-sm flex items-center gap-1.5">
                    AuraBot Assistant <Sparkles className="h-3.5 w-3.5 text-[#3DDBB5]" />
                  </p>
                  <p className="text-[11px] text-[#3DDBB5]">
                    {region} Care Guide • Online
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-1.5 hover:bg-white/10"
                aria-label="Close chat assistant"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto p-4 space-y-3 bg-[#F6F1EA]/60 dark:bg-[#061920]/70">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    m.sender === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      m.sender === "user"
                        ? "bg-[#0B3C49] text-white"
                        : "bg-white dark:bg-[#113744] text-[#0A1A1F] dark:text-white shadow-sm"
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.cta && (
                    <Link
                      href={m.cta.href}
                      className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#3DDBB5]/20 px-3 py-1 text-[11px] font-semibold text-[#0B3C49] dark:text-[#3DDBB5] hover:bg-[#3DDBB5] hover:text-[#061920] transition-colors"
                    >
                      {m.cta.label} →
                    </Link>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 px-4 py-2 border-t border-[#0B3C49]/10 dark:border-white/10 bg-white dark:bg-[#0B2933]">
              <button
                type="button"
                onClick={() => sendMessage("Book appointment")}
                className="inline-flex items-center gap-1 rounded-full bg-[#F6F1EA] dark:bg-white/10 px-2.5 py-1 text-[11px] font-medium hover:bg-[#3DDBB5]/20"
              >
                <Calendar className="h-3 w-3 text-[#24B391]" /> Book
              </button>
              <button
                type="button"
                onClick={() => sendMessage("Check insurance coverage")}
                className="inline-flex items-center gap-1 rounded-full bg-[#F6F1EA] dark:bg-white/10 px-2.5 py-1 text-[11px] font-medium hover:bg-[#3DDBB5]/20"
              >
                <ShieldCheck className="h-3 w-3 text-[#24B391]" /> Insurance
              </button>
              <button
                type="button"
                onClick={() => sendMessage("Emergency ambulance")}
                className="inline-flex items-center gap-1 rounded-full bg-[#F6F1EA] dark:bg-white/10 px-2.5 py-1 text-[11px] font-medium hover:bg-[#FF7A6B]/20"
              >
                <PhoneCall className="h-3 w-3 text-[#FF7A6B]" /> Emergency
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-2 p-3 border-t border-[#0B3C49]/10 dark:border-white/10 bg-white dark:bg-[#0B2933]"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your question..."
                className="flex-1 rounded-full bg-[#F6F1EA] dark:bg-[#061920] px-3.5 py-2 text-xs focus:outline-none"
                aria-label="Chat message input"
              />
              <button
                type="submit"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] text-white dark:text-[#061920]"
                aria-label="Send message"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-2.5">
        <a
          href={`https://wa.me/${whatsappNum}?text=Hello%20AuraCare%20Hospital%2C%20I%20need%20assistance.`}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg hover:scale-105 transition-transform"
        >
          <MessageCircle className="h-5 w-5" />
        </a>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label="Open AuraBot Care Assistant"
          className="flex h-12 items-center gap-2 rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-4 text-sm font-semibold text-white dark:text-[#061920] shadow-xl hover:scale-105 transition-transform"
        >
          <Bot className="h-5 w-5" />
          <span className="hidden sm:inline">Care Assistant</span>
        </button>
      </div>
    </div>
  );
}
