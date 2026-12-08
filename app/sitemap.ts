import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

  const staticRoutes = [
    "",
    "/about",
    "/departments",
    "/doctors",
    "/services",
    "/book",
    "/insurance",
    "/online-services",
    "/emergency",
    "/blog",
    "/contact",
    "/portal",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  try {
    const [departments, doctors, services, posts] = await Promise.all([
      prisma.department.findMany({ select: { slug: true } }),
      prisma.doctor.findMany({ select: { id: true } }),
      prisma.service.findMany({ select: { slug: true } }),
      prisma.blogPost.findMany({ select: { slug: true } }),
    ]);

    return [
      ...staticRoutes,
      ...departments.map((d) => ({
        url: `${baseUrl}/departments/${d.slug}`,
        lastModified: new Date(),
      })),
      ...doctors.map((d) => ({
        url: `${baseUrl}/doctors/${d.id}`,
        lastModified: new Date(),
      })),
      ...services.map((s) => ({
        url: `${baseUrl}/services/${s.slug}`,
        lastModified: new Date(),
      })),
      ...posts.map((p) => ({
        url: `${baseUrl}/blog/${p.slug}`,
        lastModified: new Date(),
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
