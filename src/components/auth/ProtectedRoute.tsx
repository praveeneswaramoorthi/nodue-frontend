"use client";

import React, { useEffect } from "react";
import { useAuth } from "../../context/auth-context";
import { useRouter } from "next/navigation";
import { Role } from "../../types/auth";
import { Loader2 } from "lucide-react";

export function getRoleHome(role?: string | null): string {
  switch (role) {
    case "ADMIN":
      return "/admin";
    case "HOD":
      return "/hod";
    case "ADVISOR":
      return "/advisor";
    case "STAFF":
      return "/staff";
    case "STUDENT":
      return "/student";
    case "CASHIER":
      return "/cashier";
    default:
      return "/login";
  }
}

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: Role[];
  allowStaffProfile?: boolean;
}

export function ProtectedRoute({
  children,
  allowedRoles,
  allowStaffProfile = false,
}: ProtectedRouteProps) {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  const isAuthorized = Boolean(
    user &&
      (!allowedRoles ||
        allowedRoles.includes(user.role) ||
        (allowStaffProfile &&
          (user.role === "ADVISOR" || user.role === "HOD") &&
          Boolean(user.staffProfile)))
  );

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated || !user) {
        router.replace("/login");
      } else if (!isAuthorized) {
        router.replace(getRoleHome(user.role));
      }
    }
  }, [loading, isAuthenticated, user, isAuthorized, router]);

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          minHeight: "100vh",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(at 12% 8%, rgba(154, 68, 34, 0.52) 0px, transparent 48%), radial-gradient(at 88% 18%, rgba(45, 92, 108, 0.55) 0px, transparent 48%), radial-gradient(at 22% 82%, rgba(16, 62, 74, 0.65) 0px, transparent 52%), radial-gradient(at 85% 88%, rgba(28, 48, 38, 0.6) 0px, transparent 50%), #0a1015",
          padding: 24,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
            padding: "28px 36px",
            borderRadius: 24,
            background: "rgba(12, 18, 24, 0.72)",
            border: "1px solid rgba(255, 255, 255, 0.14)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            boxShadow: "0 14px 36px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
          }}
        >
          <Loader2 className="animate-spin" style={{ width: 28, height: 28, color: "#7dd3fc" }} />
          <p style={{ fontSize: 13, color: "rgba(255, 255, 255, 0.72)", fontWeight: 500 }}>
            Verifying authorization…
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  if (!isAuthorized) {
    return (
      <div
        style={{
          display: "flex",
          minHeight: "100vh",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(at 12% 8%, rgba(154, 68, 34, 0.52) 0px, transparent 48%), radial-gradient(at 88% 18%, rgba(45, 92, 108, 0.55) 0px, transparent 48%), radial-gradient(at 22% 82%, rgba(16, 62, 74, 0.65) 0px, transparent 52%), radial-gradient(at 85% 88%, rgba(28, 48, 38, 0.6) 0px, transparent 50%), #0a1015",
          padding: 24,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
            padding: "28px 36px",
            borderRadius: 24,
            background: "rgba(12, 18, 24, 0.72)",
            border: "1px solid rgba(255, 255, 255, 0.14)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            boxShadow: "0 14px 36px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
          }}
        >
          <Loader2 className="animate-spin" style={{ width: 28, height: 28, color: "#7dd3fc" }} />
          <p style={{ fontSize: 13, color: "rgba(255, 255, 255, 0.72)", fontWeight: 500 }}>
            Redirecting to your workspace…
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
