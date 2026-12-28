"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { User } from "../types/auth";
import { apiClient, clearApiCache } from "../lib/api";
import { useRouter } from "next/navigation";
import { getRoleHome } from "../components/auth/ProtectedRoute";
import { setSessionCookie, clearSessionCookie } from "../lib/session-cookie";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter();

  const refreshUser = useCallback(async () => {
    try {
      // On the login entry point there is no session context by definition:
      // skip probing /auth/me to prevent unauthenticated 401 console noise.
      // Server-side middleware already redirects authenticated visitors.
      const onLoginPage =
        typeof window !== "undefined" && window.location.pathname === "/login";
      if (onLoginPage) {
        setUser(null);
        setLoading(false);
        return;
      }

      const res = await apiClient<{ success: boolean; data: { user: User } }>("/auth/me");
      if (res.success && res.data.user) {
        // Keep the frontend-domain session cookie in sync so Next.js
        // middleware can read the role without needing the HttpOnly JWT.
        setSessionCookie(res.data.user.role, Boolean(res.data.user.staffProfile));
        setUser(res.data.user);
      } else {
        clearSessionCookie();
        setUser(null);
      }
    } catch {
      clearSessionCookie();
      clearApiCache();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const res = await apiClient<{
        success: boolean;
        data: {
          user: User;
          accessToken?: string;
          refreshToken?: string;
        };
      }>("/auth/login", {
        method: "POST",
        data: { email, password },
      });

      if (res.success && res.data.user) {
        // Persist token in localStorage for browsers blocking 3rd-party cross-origin cookies (Safari on iOS/macOS, Helium)
        if (typeof window !== "undefined") {
          if (res.data.accessToken) {
            localStorage.setItem("nd_access_token", res.data.accessToken);
          }
          if (res.data.refreshToken) {
            localStorage.setItem("nd_refresh_token", res.data.refreshToken);
          }
        }

        // Set the frontend-domain session cookie immediately so the
        // Next.js middleware sees the role on the very first navigation.
        setSessionCookie(res.data.user.role, Boolean(res.data.user.staffProfile));
        setUser(res.data.user);
        setLoading(false);
        router.replace(getRoleHome(res.data.user.role));
      }
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const logout = async () => {
    try {
      await apiClient("/auth/logout", { method: "POST" });
    } catch (err) {
      console.warn("Logout error:", err);
    } finally {
      if (typeof window !== "undefined") {
        localStorage.removeItem("nd_access_token");
        localStorage.removeItem("nd_refresh_token");
      }
      clearSessionCookie();
      clearApiCache();
      setUser(null);
      setLoading(false);
      router.replace("/login");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
