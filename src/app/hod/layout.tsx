"use client";

import React from "react";
import AppShell from "@/components/layout/AppShell";
import { HOD_NAV } from "@/lib/navigation";

export default function HodLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      allowedRoles={["HOD"]}
      workspace="Department"
      tagline="Head of Department"
      nav={HOD_NAV}
    >
      {children}
    </AppShell>
  );
}
