"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "../../context/auth-context";
import { ApiError } from "../../lib/api";
import {
  GraduationCap,
  Lock,
  Mail,
  AlertCircle,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { ButtonSpinner } from "@/components/ui/feedback";

const loginFormSchema = z.object({
  email: z.string().min(2, "Please enter your email or register number").toLowerCase(),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormData = z.infer<typeof loginFormSchema>;

export default function LoginPage() {
  const { login } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: LoginFormData) => {
    setServerError(null);
    setSubmitting(true);
    try {
      await login(data.email, data.password);
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
      } else {
        setServerError("Failed to sign in. Please verify your connection.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-slate-50">
      {/* Left Classic Institutional Panel (Desktop) */}
      <aside className="hidden lg:flex lg:w-[46%] xl:w-[44%] relative overflow-hidden bg-slate-900 text-white flex-col justify-between p-12 xl:p-16">
        {/* Subtle architectural grid & ambient glow */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-amber-500/10 blur-3xl" />

        {/* Top Institution Identity */}
        <div className="relative z-10 flex items-center gap-3.5">
          <div className="h-11 w-11 rounded-xl bg-blue-600 border border-blue-400/30 shadow-lg shadow-blue-900/40 flex items-center justify-center">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <div>
            <div className="text-lg font-bold tracking-tight leading-none text-white">
              VCET
            </div>
            <div className="text-xs text-slate-400 font-medium tracking-wide mt-1">
              No Due Clearance Portal
            </div>
          </div>
        </div>

        {/* Center Hero Copy */}
        <div className="relative z-10 my-auto py-10 max-w-md">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold uppercase tracking-widest text-blue-200 mb-6">
            <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
            Official Academic System
          </div>

          <h2 className="text-3xl xl:text-4xl font-semibold tracking-tight leading-[1.2] text-white">
            Streamlined clearance, built for trust.
          </h2>
          <div className="h-1 w-14 bg-amber-400 rounded-full my-5" />
          <p className="text-sm xl:text-[15px] leading-relaxed text-slate-300">
            Velalar College of Engineering &amp; Technology&apos;s unified platform for
            department, faculty, fee, and final No Due verification.
          </p>

          <div className="mt-8 space-y-3.5">
            {[
              "Real-time approval status across Staff, Advisor & HOD",
              "Instant fee verification synced with Cashier records",
              "Official branded clearance & defaulter PDF reports",
            ].map((item) => (
              <div key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 border-t border-white/10 pt-6">
          <span>Autonomous Institution · Erode</span>
          <span>© {new Date().getFullYear()} VCET</span>
        </div>
      </aside>

      {/* Right Modern Sign-In Panel */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-[420px]">
          {/* Mobile Brand Header */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="h-11 w-11 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-sm">
              <GraduationCap className="h-6 w-6 text-amber-400" />
            </div>
            <div>
              <div className="text-lg font-bold tracking-tight text-slate-900 leading-none">
                VCET
              </div>
              <div className="text-xs font-medium text-slate-500 mt-1">
                No Due Clearance Portal
              </div>
            </div>
          </div>

          {/* Card Container */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_8px_30px_rgba(15,23,42,0.06)] p-7 sm:p-9">
            <div className="mb-7">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                Welcome back
              </h1>
              <p className="text-sm text-slate-500 mt-1.5">
                Sign in with your institutional email or register number.
              </p>
            </div>

            {serverError && (
              <div
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
                role="alert"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div>
                <label
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
                  htmlFor="login-email"
                >
                  Email or Register Number
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="login-email"
                    type="text"
                    {...register("email")}
                    placeholder="e.g. 22cse001 or name@vcet.edu"
                    autoComplete="username"
                    className={`w-full rounded-xl border bg-slate-50/60 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:ring-4 ${
                      errors.email
                        ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                        : "border-slate-200 focus:border-blue-600 focus:ring-blue-100"
                    }`}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
                  htmlFor="login-password"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    {...register("password")}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className={`w-full rounded-xl border bg-slate-50/60 py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:ring-4 ${
                      errors.password
                        ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                        : "border-slate-200 focus:border-blue-600 focus:ring-blue-100"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-0.5"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 active:bg-slate-950 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold py-3 px-4 shadow-sm transition-all cursor-pointer"
              >
                {submitting ? (
                  <>
                    <ButtonSpinner />
                    <span>Signing in…</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
              <span>Protected by VCET institutional access policy</span>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            Having trouble signing in? Contact your department administrator.
          </p>
        </div>
      </main>
    </div>
  );
}
