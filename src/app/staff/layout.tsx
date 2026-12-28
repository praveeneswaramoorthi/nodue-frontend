"use client";

import React from "react";
import AppShell from "@/components/layout/AppShell";
import { STAFF_NAV } from "@/lib/navigation";

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      allowedRoles={["STAFF"]}
      allowStaffProfile
      workspace="Faculty"
      tagline="Faculty Staff"
      nav={STAFF_NAV}
    >
      {children}
    </AppShell>
  );
}
