"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Baby,
  Bone,
  Brain,
  CalendarCheck,
  ChevronDown,
  Eye,
  HeartPulse,
  LayoutDashboard,
  Mail,
  Menu,
  Microscope,
  Moon,
  PhoneCall,
  Smile,
  Sparkles,
  Sun,
  User,
  X,
} from "lucide-react";
import { useApp } from "@/hooks/useAppContext";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { cn } from "@/lib/utils";

const MEGA_DEPARTMENTS = [
  {
    slug: "cardiology",
    name: "Cardiology",
    desc: "Interventional heart & cath suites",
    icon: HeartPulse,
  },
  {
    slug: "neurology",
    name: "Neurology",
    desc: "24/7 stroke & neuro-spine care",
    icon: Brain,
  },
  {
    slug: "pediatrics",
    name: "Pediatrics",
    desc: "Level-III NICU & family care",
    icon: Baby,
  },
  {
    slug: "orthopedics",
    name: "Orthopedics",
    desc: "Robotic joint & sports surgery",
    icon: Bone,
  },
  {
    slug: "dental",
    name: "Dental",
    desc: "3D smile & guided implants",
    icon: Smile,
  },
  {
    slug: "eye-care",
    name: "Eye Care",
    desc: "Bladeless LASIK & micro-cataract",
    icon: Eye,
  },
  {
    slug: "maternity",
    name: "Maternity",
    desc: "Private LDRP birthing suites",
    icon: Sparkles,
  },
  {
    slug: "diagnostics",
    name: "Diagnostics",
    desc: "3T silent MRI & molecular lab",
    icon: Microscope,
  },
];

const MORE_LINKS = [
  {
    href: "/about",
    label: "About Us",
    desc: "Our leadership, timeline & accreditations",
  },
  {
    href: "/blog",
    label: "Health Blog",
    desc: "Physician-authored clinical insights",
  },
  {
    href: "/online-services",
    label: "Online Care",
    desc: "Reports, telemedicine & ambulance",
  },
  {
    href: "/contact",
    label: "Contact & Campuses",
    desc: "Maps, hours & direct care desk",
  },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { theme, toggleTheme, regionConfig } = useApp();

  const [scrolledPast80, setScrolledPast80] = useState(false);
  const [navVisible, setNavVisible] = useState(true);
  const [opdOpen, setOpdOpen] = useState(true);
  const [openMenu, setOpenMenu] = useState<"departments" | "more" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<"departments" | "more" | null>(
    null
  );

  const lastScrollY = useRef(0);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const now = new Date();
    const hr = now.getHours();
    const day = now.getDay();
    setOpdOpen(day !== 0 && hr >= 8 && hr < 20);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolledPast80(y > 80);
      if (y < 40) {
        setNavVisible(true);
      } else if (y > lastScrollY.current + 6) {
        setNavVisible(false);
        setOpenMenu(null);
      } else if (y < lastScrollY.current - 6) {
        setNavVisible(true);
      }
      lastScrollY.current = y;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const userRole = (session?.user as { role?: string } | undefined)?.role;
  const portalHref = session
    ? userRole === "ADMIN"
      ? "/admin"
      : "/portal"
    : "/portal/login";
  const portalTooltip = session
    ? userRole === "ADMIN"
      ? "Admin Console"
      : "Patient Portal"
    : "Sign in to Patient Portal";

  const isMoreActive =
    pathname?.startsWith("/about") ||
    pathname?.startsWith("/blog") ||
    pathname?.startsWith("/online-services") ||
    pathname?.startsWith("/contact");

  const primaryTabs = [
    { id: "departments", label: "Departments", href: "/departments", hasMenu: true },
    { id: "doctors", label: "Doctors", href: "/doctors", hasMenu: false },
    { id: "services", label: "Services", href: "/services", hasMenu: false },
    { id: "insurance", label: "Insurance", href: "/insurance", hasMenu: false },
    { id: "more", label: "More", href: "/about", hasMenu: true },
  ] as const;

  const isTabActive = (id: (typeof primaryTabs)[number]["id"]) => {
    if (id === "more") return Boolean(isMoreActive);
    return Boolean(pathname?.startsWith(`/${id}`));
  };

  return (
    <>
      <header
        ref={menuContainerRef}
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-transform duration-300 ease-out",
          navVisible ? "translate-y-0" : "-translate-y-full"
        )}
      >
        {/* Slim Top Utility Bar (hides after 80px scroll) */}
        <div
          className={cn(
            "w-full bg-[#0B3C49] text-white/90 text-xs transition-all duration-300 overflow-hidden",
            scrolledPast80 ? "h-0 opacity-0" : "h-9 opacity-100"
          )}
        >
          <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <Link
              href="/emergency"
              className="inline-flex items-center gap-2 font-semibold text-white hover:text-[#3DDBB5] transition-colors whitespace-nowrap"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF7A6B] opacity-80" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF7A6B]" />
              </span>
              <span>24/7 Emergency: {regionConfig.emergencyNumber}</span>
            </Link>

            <div className="hidden md:flex items-center gap-5 text-[11px] text-white/80 whitespace-nowrap">
              <a
                href={`tel:${regionConfig.phone.replace(/[^+\d]/g, "")}`}
                className="inline-flex items-center gap-1.5 hover:text-[#3DDBB5] transition-colors"
              >
                <PhoneCall className="h-3 w-3 text-[#3DDBB5]" />
                {regionConfig.phone}
              </a>
              <a
                href={`mailto:${regionConfig.email}`}
                className="inline-flex items-center gap-1.5 hover:text-[#3DDBB5] transition-colors"
              >
                <Mail className="h-3 w-3 text-[#3DDBB5]" />
                {regionConfig.email}
              </a>
              <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    opdOpen ? "bg-[#3DDBB5]" : "bg-[#FF7A6B]"
                  )}
                />
                {opdOpen ? "Open now" : "Closed (ER 24/7)"}
              </span>
            </div>
          </div>
        </div>

        {/* Main Floating Glass Pill Navbar */}
        <div
          className={cn(
            "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 transition-all duration-300",
            scrolledPast80 ? "pt-2.5" : "pt-3"
          )}
        >
          <div
            className={cn(
              "relative flex items-center justify-between rounded-full px-4 sm:px-6 transition-all duration-300",
              scrolledPast80
                ? "h-14 bg-white/85 dark:bg-[#0B2933]/90 backdrop-blur-2xl shadow-xl shadow-[#0B3C49]/12 border border-[#0B3C49]/10 dark:border-[#3DDBB5]/20"
                : "h-16 bg-white/70 dark:bg-[#0B2933]/75 backdrop-blur-xl shadow-md border border-[#0B3C49]/10 dark:border-white/10"
            )}
          >
            {/* Left: Logo */}
            <Link
              href="/"
              className="flex items-center gap-2.5 shrink-0 group"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B3C49] to-[#3DDBB5] text-white shadow-sm transition-transform group-hover:scale-105">
                <Activity className="h-4 w-4" />
              </div>
              <div className="leading-none whitespace-nowrap">
                <span className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-[#0A1A1F] dark:text-white">
                  Aura<span className="text-[#0F6E5A] dark:text-[#3DDBB5]">Care</span>
                </span>
                <span className="block text-[9px] uppercase tracking-[0.22em] text-[#445B63] dark:text-[#9CB8C0]">
                  Hospital • {regionConfig.code}
                </span>
              </div>
            </Link>

            {/* Center: 5 Single-Line Primary Links */}
            <nav
              className="hidden lg:flex items-center gap-1 xl:gap-2"
              aria-label="Main navigation"
            >
              {primaryTabs.map((item) => {
                const active = isTabActive(item.id);
                const menuOpen =
                  (item.id === "departments" && openMenu === "departments") ||
                  (item.id === "more" && openMenu === "more");

                if (item.hasMenu) {
                  return (
                    <div key={item.id} className="relative">
                      <button
                        type="button"
                        aria-expanded={menuOpen}
                        onClick={() =>
                          setOpenMenu((cur) =>
                            cur === item.id ? null : (item.id as "departments" | "more")
                          )
                        }
                        onKeyDown={(e) => {
                          if (e.key === "ArrowDown") {
                            e.preventDefault();
                            setOpenMenu(item.id as "departments" | "more");
                          }
                        }}
                        className={cn(
                          "group relative inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                          active || menuOpen
                            ? "text-[#0B3C49] dark:text-[#3DDBB5]"
                            : "text-[#0A1A1F]/80 dark:text-white/80 hover:text-[#0B3C49] dark:hover:text-[#3DDBB5]"
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="navbar-active-pill"
                            transition={{ type: "spring", stiffness: 380, damping: 30 }}
                            className="absolute inset-0 -z-10 rounded-full bg-[#0B3C49]/8 dark:bg-[#3DDBB5]/15"
                          />
                        )}
                        <span>{item.label}</span>
                        <ChevronDown
                          className={cn(
                            "h-3.5 w-3.5 transition-transform duration-200",
                            menuOpen && "rotate-180"
                          )}
                        />
                        <span className="pointer-events-none absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#3DDBB5] opacity-0 transition-opacity group-hover:opacity-100" />
                      </button>

                      {/* More Dropdown anchored directly underneath More */}
                      <AnimatePresence>
                        {item.id === "more" && openMenu === "more" && (
                          <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 6 }}
                            transition={{ duration: 0.2 }}
                            className="absolute left-1/2 -translate-x-1/2 top-full mt-4 w-72 rounded-3xl border border-[#0B3C49]/15 dark:border-[#3DDBB5]/20 bg-white/95 dark:bg-[#0B2933]/95 backdrop-blur-2xl p-3 shadow-2xl space-y-1 z-50"
                          >
                            {MORE_LINKS.map((sub, idx) => (
                              <motion.div
                                key={sub.href}
                                initial={{ opacity: 0, x: -6 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.04 }}
                              >
                                <Link
                                  href={sub.href}
                                  onClick={() => setOpenMenu(null)}
                                  className="block rounded-2xl px-4 py-3 hover:bg-[#0B3C49]/5 dark:hover:bg-white/5 transition-colors"
                                >
                                  <p className="text-sm font-semibold text-[#0A1A1F] dark:text-white">
                                    {sub.label}
                                  </p>
                                  <p className="text-[11px] text-[#445B63] dark:text-[#9CB8C0]">
                                    {sub.desc}
                                  </p>
                                </Link>
                              </motion.div>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className={cn(
                      "group relative whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                      active
                        ? "text-[#0B3C49] dark:text-[#3DDBB5]"
                        : "text-[#0A1A1F]/80 dark:text-white/80 hover:text-[#0B3C49] dark:hover:text-[#3DDBB5]"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="navbar-active-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 -z-10 rounded-full bg-[#0B3C49]/8 dark:bg-[#3DDBB5]/15"
                      />
                    )}
                    <span>{item.label}</span>
                    <span className="pointer-events-none absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#3DDBB5] opacity-0 transition-opacity group-hover:opacity-100" />
                  </Link>
                );
              })}
            </nav>

            {/* Right: 3 Compact Controls Only */}
            <div className="flex items-center gap-2 shrink-0">
              {/* 1. Dark Mode Toggle (icon only) */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle dark mode"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#0B3C49]/15 dark:border-white/15 text-[#0A1A1F] dark:text-white hover:border-[#3DDBB5] transition-colors"
              >
                {theme === "light" ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4 text-[#3DDBB5]" />
                )}
              </button>

              {/* 2. Patient Portal Icon Button with Tooltip */}
              <div className="relative group hidden sm:block">
                <Link
                  href={portalHref}
                  aria-label={portalTooltip}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#0B3C49]/15 dark:border-white/15 text-[#0B3C49] dark:text-[#3DDBB5] hover:bg-[#0B3C49]/5 dark:hover:bg-white/10 transition-colors"
                >
                  {userRole === "ADMIN" ? (
                    <LayoutDashboard className="h-4 w-4" />
                  ) : (
                    <User className="h-4 w-4" />
                  )}
                </Link>
                <span
                  role="tooltip"
                  className="pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#0A1A1F] px-2.5 py-1 text-[11px] font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
                >
                  {portalTooltip}
                </span>
              </div>

              {/* 3. Book Appointment Primary CTA */}
              <Link href="/book" className="hidden sm:block shrink-0">
                <MagneticButton className="whitespace-nowrap rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-4 lg:px-5 py-2 text-xs lg:text-sm font-semibold text-white dark:text-[#061920] shadow-md hover:bg-[#105061] dark:hover:bg-[#7CEAD0]">
                  <CalendarCheck className="mr-1.5 h-3.5 w-3.5 shrink-0" />
                  <span>Book Appointment</span>
                </MagneticButton>
              </Link>

              {/* Mobile Hamburger */}
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#0B3C49] text-white dark:bg-[#3DDBB5] dark:text-[#061920]"
                aria-label="Open navigation menu"
              >
                <Menu className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Departments Mega Menu */}
          <AnimatePresence>
            {openMenu === "departments" && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.2 }}
                className="mt-2 rounded-3xl border border-[#0B3C49]/15 dark:border-[#3DDBB5]/20 bg-white/95 dark:bg-[#0B2933]/95 backdrop-blur-2xl p-6 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-6"
              >
                <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {MEGA_DEPARTMENTS.map((dept, idx) => {
                    const Icon = dept.icon;
                    return (
                      <motion.div
                        key={dept.slug}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.03 }}
                      >
                        <Link
                          href={`/departments/${dept.slug}`}
                          onClick={() => setOpenMenu(null)}
                          className="group flex flex-col gap-2 rounded-2xl p-3 hover:bg-[#0B3C49]/5 dark:hover:bg-white/5 transition-colors"
                        >
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3DDBB5]/20 text-[#0B3C49] dark:text-[#3DDBB5] group-hover:bg-[#0B3C49] group-hover:text-white transition-colors">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-[#0A1A1F] dark:text-white">
                              {dept.name}
                            </p>
                            <p className="text-[11px] text-[#445B63] dark:text-[#9CB8C0]">
                              {dept.desc}
                            </p>
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Featured Card */}
                <div className="lg:col-span-4 rounded-2xl bg-gradient-to-br from-[#0B3C49] to-[#16687D] p-5 text-white flex flex-col justify-between">
                  <div>
                    <span className="rounded-full bg-[#3DDBB5] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#061920]">
                      Same-Day Care
                    </span>
                    <h3 className="mt-3 font-serif text-xl font-semibold">
                      Not sure which specialist?
                    </h3>
                    <p className="mt-1.5 text-xs text-white/80">
                      Explore all 8 departments or verify your insurance coverage before booking.
                    </p>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href="/departments"
                      onClick={() => setOpenMenu(null)}
                      className="inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#061920]"
                    >
                      All Departments <ArrowRight className="h-3 w-3" />
                    </Link>
                    <Link
                      href="/insurance"
                      onClick={() => setOpenMenu(null)}
                      className="rounded-full border border-white/30 px-3.5 py-1.5 text-xs font-semibold"
                    >
                      Check Coverage
                    </Link>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </header>

      {/* Mobile Fullscreen Animated Overlay Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, clipPath: "circle(0% at 95% 5%)" }}
            animate={{ opacity: 1, clipPath: "circle(150% at 95% 5%)" }}
            exit={{ opacity: 0, clipPath: "circle(0% at 95% 5%)" }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[80] flex flex-col justify-between bg-[#0B3C49] p-6 sm:p-10 text-white overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <span className="font-serif text-2xl font-semibold">
                Aura<span className="text-[#3DDBB5]">Care</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                aria-label="Close navigation menu"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <nav className="my-6 space-y-3">
              {/* Departments Accordion */}
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setMobileSection((s) =>
                      s === "departments" ? null : "departments"
                    )
                  }
                  className="flex w-full items-center justify-between font-serif text-3xl font-medium"
                >
                  <span>Departments</span>
                  <ChevronDown
                    className={cn(
                      "h-6 w-6 transition-transform",
                      mobileSection === "departments" && "rotate-180"
                    )}
                  />
                </button>
                {mobileSection === "departments" && (
                  <div className="mt-3 grid grid-cols-2 gap-2 pl-2">
                    {MEGA_DEPARTMENTS.map((d) => (
                      <Link
                        key={d.slug}
                        href={`/departments/${d.slug}`}
                        className="rounded-xl bg-white/10 px-3 py-2 text-sm text-white/90"
                      >
                        {d.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {[
                { href: "/doctors", label: "Doctors" },
                { href: "/services", label: "Services" },
                { href: "/insurance", label: "Insurance" },
              ].map((l, i) => (
                <motion.div
                  key={l.href}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i }}
                >
                  <Link
                    href={l.href}
                    className="block font-serif text-3xl font-medium hover:text-[#3DDBB5]"
                  >
                    {l.label}
                  </Link>
                </motion.div>
              ))}

              {/* More Accordion */}
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setMobileSection((s) => (s === "more" ? null : "more"))
                  }
                  className="flex w-full items-center justify-between font-serif text-3xl font-medium"
                >
                  <span>More</span>
                  <ChevronDown
                    className={cn(
                      "h-6 w-6 transition-transform",
                      mobileSection === "more" && "rotate-180"
                    )}
                  />
                </button>
                {mobileSection === "more" && (
                  <div className="mt-3 space-y-2 pl-2">
                    {MORE_LINKS.map((m) => (
                      <Link
                        key={m.href}
                        href={m.href}
                        className="block rounded-xl bg-white/10 px-4 py-2.5 text-sm"
                      >
                        {m.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </nav>

            <div className="space-y-3 border-t border-white/15 pt-6">
              <a
                href={`tel:${regionConfig.emergencyNumber}`}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#FF7A6B] py-3.5 text-sm font-bold text-white shadow-lg"
              >
                <PhoneCall className="h-4 w-4" />
                Emergency: Call {regionConfig.emergencyNumber}
              </a>
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href={portalHref}
                  className="flex items-center justify-center gap-2 rounded-full border border-white/25 py-3 text-sm font-semibold text-white"
                >
                  <User className="h-4 w-4 text-[#3DDBB5]" />
                  Patient Portal
                </Link>
                <Link
                  href="/book"
                  className="flex items-center justify-center gap-2 rounded-full bg-[#3DDBB5] py-3 text-sm font-bold text-[#061920]"
                >
                  <CalendarCheck className="h-4 w-4" />
                  Book Visit
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
