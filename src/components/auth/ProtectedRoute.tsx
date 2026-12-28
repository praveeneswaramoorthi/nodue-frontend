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
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated || !user) {
        router.replace("/login");
      } else if (allowedRoles && !allowedRoles.includes(user.role)) {
        router.replace(getRoleHome(user.role));
      }
    }
  }, [loading, isAuthenticated, user, allowedRoles, router]);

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
            background: "rgba(0, 0, 0, 0.28)",
            border: "1px solid rgba(255, 255, 255, 0.14)",
            backdropFilter: "saturate(180%) blur(32px)",
            WebkitBackdropFilter: "saturate(180%) blur(32px)",
            boxShadow: "0 20px 50px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.16)",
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

  if (allowedRoles && !allowedRoles.includes(user.role)) {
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
            background: "rgba(0, 0, 0, 0.28)",
            border: "1px solid rgba(255, 255, 255, 0.14)",
            backdropFilter: "saturate(180%) blur(32px)",
            WebkitBackdropFilter: "saturate(180%) blur(32px)",
            boxShadow: "0 20px 50px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.16)",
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
