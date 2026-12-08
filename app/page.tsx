import React from "react";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import { HomeHero, type SearchableItem } from "@/components/sections/HomeHero";
import { ServicesOverview } from "@/components/sections/ServicesOverview";
import { StatsSection } from "@/components/sections/StatsSection";
import { BelowFoldSections } from "@/components/sections/BelowFoldSections";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [departments, doctors, services, providers, posts] = await Promise.all([
    prisma.department.findMany({ orderBy: { name: "asc" } }),
    prisma.doctor.findMany({
      include: { department: true },
      orderBy: [{ featured: "desc" }, { rating: "desc" }],
    }),
    prisma.service.findMany({ orderBy: { name: "asc" } }),
    prisma.insuranceProvider.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
    }),
    prisma.blogPost.findMany({
      orderBy: { publishedAt: "desc" },
      take: 3,
    }),
  ]);

  const deptSummaries = departments.map((d) => ({
    id: d.id,
    slug: d.slug,
    name: d.name,
    tagline: d.tagline,
    iconName: d.iconName,
    image: d.image,
    location: d.location,
    treatments: safeJsonParse<string[]>(d.treatments, []),
  }));

  const doctorSummaries = doctors.slice(0, 8).map((doc) => ({
    id: doc.id,
    name: doc.name,
    title: doc.title,
    specialty: doc.specialty,
    departmentName: doc.department.name,
    experienceYears: doc.experienceYears,
    rating: doc.rating,
    reviewCount: doc.reviewCount,
    consultationFee: doc.consultationFee,
    image: doc.image,
    availableNow: doc.availableNow,
    acceptedInsurance: safeJsonParse<string[]>(doc.acceptedInsurance, []),
  }));

  const searchItems: SearchableItem[] = [
    ...doctors.map((doc) => ({
      id: doc.id,
      label: doc.name,
      sublabel: `${doc.specialty} • ${doc.department.name}`,
      type: "Doctor" as const,
      href: `/doctors/${doc.id}`,
    })),
    ...departments.map((d) => ({
      id: d.id,
      label: d.name,
      sublabel: d.tagline,
      type: "Department" as const,
      href: `/departments/${d.slug}`,
    })),
    ...services.map((s) => ({
      id: s.id,
      label: s.name,
      sublabel: s.category,
      type: "Service" as const,
      href: `/services/${s.slug}`,
    })),
  ];

  const availableDoctorsCount = doctors.filter((d) => d.availableNow).length;

  return (
    <>
      <HomeHero
        searchItems={searchItems}
        availableDoctorsCount={availableDoctorsCount}
      />
      <ServicesOverview departments={deptSummaries} />
      <StatsSection />
      <BelowFoldSections
        departments={deptSummaries}
        doctors={doctorSummaries}
        providers={providers.map((p) => ({
          id: p.id,
          slug: p.slug,
          name: p.name,
          region: p.region,
          type: p.type,
          logo: p.logo,
          coverageRate: p.coverageRate,
        }))}
        posts={posts.map((p) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          excerpt: p.excerpt,
          category: p.category,
          authorName: p.authorName,
          image: p.image,
          readTimeMins: p.readTimeMins,
        }))}
      />
    </>
  );
}
