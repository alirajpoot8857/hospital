"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Calendar,
  Search,
  ShieldCheck,
  Star,
} from "lucide-react";
import { TiltCard } from "@/components/ui/TiltCard";
import { AuraSelect } from "@/components/ui/AuraSelect";
import { formatCurrency } from "@/lib/utils";
import { useApp } from "@/hooks/useAppContext";

export interface DirectoryDoctor {
  id: string;
  name: string;
  title: string;
  specialty: string;
  departmentName: string;
  departmentSlug: string;
  gender: string;
  experienceYears: number;
  rating: number;
  reviewCount: number;
  consultationFee: number;
  image: string;
  availableNow: boolean;
  acceptedInsurance: string[];
}

export function DoctorsDirectory({
  doctors,
  departments,
  initialDept = "all",
  initialQuery = "",
}: {
  doctors: DirectoryDoctor[];
  departments: { slug: string; name: string }[];
  initialDept?: string;
  initialQuery?: string;
}) {
  const { region } = useApp();
  const [search, setSearch] = useState(initialQuery);
  const [deptFilter, setDeptFilter] = useState(initialDept);
  const [genderFilter, setGenderFilter] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [minExp, setMinExp] = useState(0);

  const filtered = useMemo(() => {
    return doctors.filter((d) => {
      const q = search.trim().toLowerCase();
      if (
        q &&
        !d.name.toLowerCase().includes(q) &&
        !d.specialty.toLowerCase().includes(q) &&
        !d.departmentName.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (deptFilter !== "all" && d.departmentSlug !== deptFilter) return false;
      if (genderFilter !== "all" && d.gender !== genderFilter) return false;
      if (availabilityFilter === "available" && !d.availableNow) return false;
      if (d.experienceYears < minExp) return false;
      return true;
    });
  }, [doctors, search, deptFilter, genderFilter, availabilityFilter, minExp]);

  return (
    <div className="space-y-8">
      {/* Filter Toolbar */}
      <div className="rounded-3xl glass-card p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#445B63]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search doctor name or specialty..."
            className="w-full rounded-2xl bg-white/80 dark:bg-[#061920] pl-10 pr-4 py-2.5 text-sm border border-[#0B3C49]/10 dark:border-white/10 focus:outline-none focus:border-[#3DDBB5]"
          />
        </div>

        <AuraSelect
          ariaLabel="Filter by department"
          value={deptFilter}
          onChange={setDeptFilter}
          options={[
            { value: "all", label: "All Departments" },
            ...departments.map((dep) => ({ value: dep.slug, label: dep.name })),
          ]}
        />

        <AuraSelect
          ariaLabel="Filter by gender"
          value={genderFilter}
          onChange={setGenderFilter}
          options={[
            { value: "all", label: "Any Gender" },
            { value: "Female", label: "Female" },
            { value: "Male", label: "Male" },
          ]}
        />

        <div className="flex gap-2">
          <AuraSelect
            className="flex-1"
            ariaLabel="Filter by availability"
            value={availabilityFilter}
            onChange={setAvailabilityFilter}
            options={[
              { value: "all", label: "Any Status" },
              { value: "available", label: "Available Today" },
            ]}
          />
          <AuraSelect
            className="w-28"
            ariaLabel="Filter by experience"
            value={String(minExp)}
            onChange={(val) => setMinExp(Number(val))}
            options={[
              { value: "0", label: "Any Exp" },
              { value: "10", label: "10+ yrs" },
              { value: "15", label: "15+ yrs" },
            ]}
          />
        </div>
      </div>

      <p className="text-xs font-semibold uppercase tracking-wider text-[#445B63] dark:text-[#9CB8C0]">
        Showing {filtered.length} specialist{filtered.length === 1 ? "" : "s"}
      </p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl glass-card p-12 text-center">
          <p className="font-serif text-2xl font-semibold">No matching physicians found</p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setDeptFilter("all");
              setGenderFilter("all");
              setAvailabilityFilter("all");
              setMinExp(0);
            }}
            className="mt-4 rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-5 py-2 text-sm font-semibold text-white dark:text-[#061920]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((doc) => (
            <TiltCard key={doc.id} cursorLabel="Book">
              <div className="h-full overflow-hidden rounded-3xl glass-card shadow-sm hover:shadow-xl transition-shadow flex flex-col justify-between">
                <div>
                  <div className="relative h-64 overflow-hidden">
                    <Image
                      src={doc.image}
                      alt={doc.name}
                      fill
                      sizes="400px"
                      className="object-cover object-top"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#061920]/80 via-transparent to-transparent" />
                    {doc.availableNow && (
                      <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-[#0B3C49]/85 px-3 py-1 text-[11px] font-semibold text-[#3DDBB5]">
                        <span className="h-2 w-2 rounded-full bg-[#3DDBB5] animate-pulse" />
                        Available Today
                      </span>
                    )}
                    <span className="absolute top-4 right-4 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-[#0A1A1F]">
                      <Star className="h-3.5 w-3.5 fill-[#FF7A6B] text-[#FF7A6B]" />
                      {doc.rating.toFixed(1)} ({doc.reviewCount})
                    </span>
                    <div className="absolute bottom-4 left-5 right-5 text-white">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#3DDBB5]">
                        {doc.departmentName}
                      </span>
                      <h2 className="font-serif text-2xl font-semibold">
                        {doc.name}
                      </h2>
                    </div>
                  </div>

                  <div className="p-6 space-y-3">
                    <p className="text-sm font-medium text-[#0A1A1F] dark:text-white">
                      {doc.title}
                    </p>
                    <p className="text-xs text-[#445B63] dark:text-[#9CB8C0]">
                      {doc.specialty} • {doc.experienceYears} years experience • {doc.gender}
                    </p>
                    <div className="flex items-center gap-1.5 text-xs text-[#24B391] dark:text-[#3DDBB5]">
                      <ShieldCheck className="h-4 w-4 shrink-0" />
                      <span className="truncate">
                        {doc.acceptedInsurance.slice(0, 2).join(", ")}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-4 border-t border-[#0B3C49]/10 dark:border-white/10 flex items-center justify-between">
                  <div>
                    <span className="block text-[10px] uppercase text-[#445B63] dark:text-[#9CB8C0]">
                      Consultation Fee
                    </span>
                    <span className="font-semibold text-sm">
                      {formatCurrency(doc.consultationFee, region)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/doctors/${doc.id}`}
                      className="rounded-full border border-[#0B3C49]/20 dark:border-white/20 px-4 py-2 text-xs font-semibold hover:bg-[#0B3C49]/5"
                    >
                      Profile
                    </Link>
                    <Link
                      href={`/book?doctorId=${doc.id}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#0B3C49] dark:bg-[#3DDBB5] px-4 py-2 text-xs font-semibold text-white dark:text-[#061920]"
                    >
                      <Calendar className="h-3.5 w-3.5" /> Book
                    </Link>
                  </div>
                </div>
              </div>
            </TiltCard>
          ))}
        </div>
      )}
    </div>
  );
}
