"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, GraduationCap, LogOut, Menu, Search, X } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/context/auth-context";
import { Role } from "@/types/auth";
import { ADVISOR_NAV, HOD_NAV, TEACHING_NAV } from "@/lib/navigation";

export interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
}

interface AppShellProps {
  allowedRoles: Role[];
  allowStaffProfile?: boolean;
  workspace: string;
  tagline: string;
  nav: NavItem[];
  children: React.ReactNode;
}

function formatCrumb(segment: string): string {
  return segment
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export default function AppShell({
  allowedRoles,
  allowStaffProfile = false,
  workspace,
  tagline,
  nav,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isDualTeachingUser = Boolean(
    user && (user.role === "ADVISOR" || user.role === "HOD") && user.staffProfile
  );
  const isStaffRoute = pathname === "/staff" || pathname.startsWith("/staff/");

  // Unified one-module sidebar: when an Advisor/HOD has an attached Staff profile,
  // show BOTH their primary module navigation and a Teaching section on every route
  // (including /staff/*), so they never feel kicked into a separate portal.
  const effectiveWorkspace =
    isDualTeachingUser && isStaffRoute
      ? user?.role === "HOD"
        ? "Department"
        : "Advisor"
      : workspace;
  const effectiveNav =
    isDualTeachingUser && isStaffRoute
      ? user?.role === "HOD"
        ? HOD_NAV
        : ADVISOR_NAV
      : nav;
  const extraTeachingNav = isDualTeachingUser ? TEACHING_NAV : [];
  const allNavItems = [...effectiveNav, ...extraTeachingNav];
  const roleBadgeLabel = user
    ? isDualTeachingUser
      ? `${user.role} · STAFF`
      : user.role
    : tagline;

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sidebarOpen]);

  const crumbs = pathname.split("/").filter(Boolean);

  useEffect(() => {
    const activeItem = allNavItems.find((item) =>
      item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`)
    );
    const titleText =
      activeItem?.label ||
      (crumbs.length > 0 ? formatCrumb(crumbs[crumbs.length - 1]) : effectiveWorkspace);
    if (typeof document !== "undefined") {
      document.title = `${titleText} | Vcet No Due Clearance Portal`;
    }
  }, [pathname, allNavItems, crumbs, effectiveWorkspace]);

  // NOTE: No `mounted` guard here by design. Every node rendered below is
  // SSR-deterministic (static nav config, usePathname, initial auth state),
  // so the server HTML and the first client render always match. Auth resolves
  // after hydration inside ProtectedRoute, which renders its own deterministic
  // loading shell meanwhile. A client-only `mounted` boolean would diverge
  // from the server under Fast Refresh (preserved hook state) and recreate
  // the hydration mismatch this shell exists to prevent.
  const initials = user ? `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase() : "–";

  return (
    <ProtectedRoute allowedRoles={allowedRoles} allowStaffProfile={allowStaffProfile}>
      <div className="relative flex min-h-screen w-full overflow-x-clip text-white bg-[#0c1418]">
        {/* GPU-composited ambient wash layer (replaces expensive background-attachment: fixed) */}
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 90% 45% at 25% 0%, rgba(168, 72, 34, 0.72) 0%, transparent 65%), radial-gradient(ellipse 75% 40% at 85% 12%, rgba(124, 92, 56, 0.45) 0%, transparent 60%), radial-gradient(ellipse 85% 50% at 20% 55%, rgba(44, 78, 56, 0.58) 0%, transparent 65%), radial-gradient(ellipse 90% 55% at 75% 88%, rgba(16, 62, 74, 0.78) 0%, transparent 68%), #0c1418",
            transform: "translateZ(0)",
          }}
        />
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-slate-900/35 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Frosted Glass Left Sidebar */}
        <aside
          className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-[256px] shrink-0 flex flex-col border-r border-white/[0.08] transition-transform duration-200 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          }`}
          style={{
            background:
              "linear-gradient(180deg, rgba(118, 48, 28, 0.36) 0%, rgba(42, 48, 36, 0.34) 48%, rgba(16, 46, 54, 0.42) 100%)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            boxShadow: "4px 0 24px rgba(0, 0, 0, 0.22)",
          }}
          aria-label="Primary navigation"
        >
          {/* Brand Header */}
          <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-[0_6px_16px_rgba(2,132,199,0.28)] border border-white/40 flex items-center justify-center shrink-0">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[19px] font-bold tracking-tight text-white leading-none font-serif">
                VCET
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.1em] text-white/60 mt-1 truncate">
                No Due Clearance Portal
              </div>
            </div>
            <button
              className="ml-auto lg:hidden inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 border border-white/15 text-white/90 hover:bg-white/20 hover:text-white transition-colors"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 overflow-y-auto nd-sidebar-scroll px-3 py-2" id="nd-primary-nav">
            <div className="text-[10px] font-bold uppercase tracking-wider text-white/45 mb-2 px-2.5 mt-3">
              {effectiveWorkspace}
            </div>
            <div className="flex flex-col gap-0.5">
              {effectiveNav.map((item) => {
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative flex items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] transition-all ${
                      isActive
                        ? "bg-white/15 border border-white/25 text-white font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
                        : "border border-transparent text-white/70 font-medium hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon
                      className={`h-[17px] w-[17px] shrink-0 ${
                        isActive ? "text-white" : "text-white/55"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>

            {extraTeachingNav.length > 0 && (
              <>
                <div className="text-[10px] font-bold uppercase tracking-wider text-white/45 mb-2 px-2.5 mt-4 pt-3 border-t border-white/10">
                  Teaching
                </div>
                <div className="flex flex-col gap-0.5">
                  {extraTeachingNav.map((item) => {
                    const isActive = item.exact
                      ? pathname === item.href
                      : pathname === item.href || pathname.startsWith(`${item.href}/`);
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={isActive ? "page" : undefined}
                        className={`relative flex items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] transition-all ${
                          isActive
                            ? "bg-white/15 border border-white/25 text-white font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
                            : "border border-transparent text-white/70 font-medium hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <Icon
                          className={`h-[17px] w-[17px] shrink-0 ${
                            isActive ? "text-white" : "text-white/55"
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </>
            )}
          </nav>

          {/* Bottom User Card */}
          <div className="p-3.5 border-t border-white/10">
            <div className="flex items-center gap-2.5 rounded-2xl bg-white/10 border border-white/15 p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]">
              <Link
                href="/profile"
                className="flex items-center gap-2.5 min-w-0 flex-1 no-underline"
                title="Manage Profile & Security"
              >
                <div
                  className="h-9 w-9 rounded-full bg-white/15 border border-white/25 text-white text-xs font-bold flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-semibold text-white truncate leading-tight">
                    {user ? `${user.firstName} ${user.lastName}` : "—"}
                  </div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-white/60 mt-0.5 truncate">
                    {roleBadgeLabel}
                  </div>
                </div>
              </Link>
              <button
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-white/80 bg-white/10 hover:bg-white/20 border border-white/15 transition-colors shrink-0 cursor-pointer"
                onClick={() => logout()}
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </aside>

        {/* Main Column */}
        <div className="relative z-10 flex-1 min-w-0 flex flex-col">
          {/* Floating Frosted Glass Top Navbar */}
          <div className="sticky top-0 z-20 px-4 sm:px-6 lg:px-8 pt-4">
            <header
              className="h-14 rounded-2xl border border-white/10 px-4 sm:px-5 flex items-center justify-between gap-3"
              style={{
                background:
                  "linear-gradient(90deg, rgba(118, 52, 30, 0.32) 0%, rgba(36, 56, 52, 0.3) 100%)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                boxShadow:
                  "0 8px 24px rgba(0, 0, 0, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
              }}
            >
              {/* Left Breadcrumbs */}
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 border border-white/15 text-white hover:bg-white/20 transition-colors shrink-0"
                  onClick={() => setSidebarOpen((v) => !v)}
                  aria-label="Open navigation menu"
                  aria-expanded={sidebarOpen}
                  aria-controls="nd-primary-nav"
                >
                  <Menu className="h-4 w-4" />
                </button>
                <nav
                  className="flex items-center gap-1.5 text-[13px] text-white/60 truncate"
                  aria-label="Breadcrumb"
                >
                  {crumbs.length > 0 ? (
                    crumbs.map((c, i) => {
                      const isLast = i === crumbs.length - 1;
                      return (
                        <React.Fragment key={i}>
                          {i > 0 && <span className="text-white/30">/</span>}
                          <span
                            className={
                              isLast
                                ? "text-white font-semibold truncate"
                                : "text-white/60 truncate"
                            }
                          >
                            {formatCrumb(c)}
                          </span>
                        </React.Fragment>
                      );
                    })
                  ) : (
                    <span className="text-white font-semibold">{workspace}</span>
                  )}
                  {crumbs.length === 1 && (
                    <>
                      <span className="text-white/30">/</span>
                      <span className="text-white font-semibold">Dashboard</span>
                    </>
                  )}
                </nav>
              </div>

              {/* Right Utilities */}
              <div className="flex items-center gap-2.5 shrink-0">
                <div className="hidden md:flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1.5 text-white/60 w-44 lg:w-52">
                  <Search className="h-3.5 w-3.5 text-white/60 shrink-0" />
                  <input
                    type="search"
                    placeholder="Search records..."
                    aria-label="Search records"
                    className="w-full bg-transparent text-xs text-white placeholder:text-white/45 outline-none"
                  />
                </div>

                <button
                  type="button"
                  aria-label="Notifications"
                  className="relative inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 border border-white/15 text-white/80 hover:bg-white/20 hover:text-white transition-colors cursor-pointer"
                >
                  <Bell className="h-4 w-4" />
                  <span
                    className="absolute top-2 right-2 h-2 w-2 rounded-full bg-sky-400 ring-2 ring-slate-900"
                    aria-hidden="true"
                  />
                </button>

                <span className="hidden xl:inline-flex items-center rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-semibold text-white/85 whitespace-nowrap">
                  {user?.department?.code ? `AY 2023–2027 | ${user.department.code}` : "VCET Portal"}
                </span>

                <Link
                  href="/profile"
                  className="flex items-center gap-2 rounded-full bg-white/10 border border-white/15 p-1 sm:pl-1 sm:pr-3 sm:py-1 hover:bg-white/15 transition-colors no-underline shrink-0"
                  title="Manage Profile & Security"
                >
                  <div
                    className="h-7 w-7 rounded-full bg-white/15 border border-white/25 text-white text-[11px] font-bold flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    {initials}
                  </div>
                  <div className="hidden sm:block leading-tight">
                    <div className="text-[12px] font-semibold text-white">
                      {user ? `${user.firstName} ${user.lastName}` : "—"}
                    </div>
                    <div className="text-[9.5px] font-semibold uppercase tracking-wider text-white/60">
                      {user ? (isDualTeachingUser ? `${user.role} · STAFF` : user.role) : ""}
                    </div>
                  </div>
                </Link>
              </div>
            </header>
          </div>

          <main className="flex-1 w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7 min-w-0">
            {children}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
