"use client";

import React from "react";
import AppShell from "@/components/layout/AppShell";
import { ADVISOR_NAV } from "@/lib/navigation";

export default function AdvisorLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      allowedRoles={["ADVISOR"]}
      workspace="Advisor"
      tagline="Classroom Advisor"
      nav={ADVISOR_NAV}
    >
      {children}
    </AppShell>
  );
}
