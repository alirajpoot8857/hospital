import React from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PatientPortalClient } from "@/components/sections/PatientPortalClient";

export const dynamic = "force-dynamic";

export default async function PatientPortalPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/portal/login");
  }

  const providers = await prisma.insuranceProvider.findMany({
    where: { active: true },
    select: { id: true, name: true, type: true },
    orderBy: { name: "asc" },
  });

  return <PatientPortalClient providers={providers} />;
}
