"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { DeptSummary } from "@/components/sections/ServicesOverview";
import type { DoctorSummary } from "@/components/sections/FeaturedDoctors";
import type { InsurancePartnerSummary } from "@/components/sections/InsuranceMarqueeSection";
import type { BlogSummary } from "@/components/sections/LatestBlogSection";

const DepartmentsHorizontal = dynamic(() =>
  import("@/components/sections/DepartmentsHorizontal").then(
    (m) => m.DepartmentsHorizontal
  )
);
const FeaturedDoctors = dynamic(() =>
  import("@/components/sections/FeaturedDoctors").then(
    (m) => m.FeaturedDoctors
  )
);
const WhyChooseUs = dynamic(() =>
  import("@/components/sections/WhyChooseUs").then((m) => m.WhyChooseUs)
);
const InsuranceMarqueeSection = dynamic(() =>
  import("@/components/sections/InsuranceMarqueeSection").then(
    (m) => m.InsuranceMarqueeSection
  )
);
const TestimonialsSection = dynamic(() =>
  import("@/components/sections/TestimonialsSection").then(
    (m) => m.TestimonialsSection
  )
);
const HealthPackagesSection = dynamic(() =>
  import("@/components/sections/HealthPackagesSection").then(
    (m) => m.HealthPackagesSection
  )
);
const LatestBlogSection = dynamic(() =>
  import("@/components/sections/LatestBlogSection").then(
    (m) => m.LatestBlogSection
  )
);
const EmergencyBanner = dynamic(() =>
  import("@/components/sections/LatestBlogSection").then(
    (m) => m.EmergencyBanner
  )
);

function InViewSlot({
  children,
  minHeight = 420,
}: {
  children: React.ReactNode;
  minHeight?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible || !ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "900px 0px" }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div ref={ref} style={visible ? undefined : { minHeight }}>
      {visible ? children : null}
    </div>
  );
}

export function BelowFoldSections({
  departments,
  doctors,
  providers,
  posts,
}: {
  departments: DeptSummary[];
  doctors: DoctorSummary[];
  providers: InsurancePartnerSummary[];
  posts: BlogSummary[];
}) {
  return (
    <>
      <InViewSlot minHeight={720}>
        <DepartmentsHorizontal departments={departments} />
      </InViewSlot>
      <InViewSlot minHeight={560}>
        <FeaturedDoctors doctors={doctors} />
      </InViewSlot>
      <InViewSlot minHeight={620}>
        <WhyChooseUs />
      </InViewSlot>
      <InViewSlot minHeight={260}>
        <InsuranceMarqueeSection providers={providers} />
      </InViewSlot>
      <InViewSlot minHeight={520}>
        <TestimonialsSection />
      </InViewSlot>
      <InViewSlot minHeight={560}>
        <HealthPackagesSection />
      </InViewSlot>
      <InViewSlot minHeight={520}>
        <LatestBlogSection posts={posts} />
      </InViewSlot>
      <InViewSlot minHeight={220}>
        <EmergencyBanner />
      </InViewSlot>
    </>
  );
}
