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
  User,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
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
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [isStaffMode, setIsStaffMode] = useState<boolean>(false);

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
    <div
      className="relative min-h-[100dvh] w-full overflow-x-hidden text-white flex items-center justify-center px-5 py-8 sm:px-8 sm:py-10"
      style={{
        background:
          "radial-gradient(circle at 8% 8%, rgba(180, 83, 42, 0.42) 0%, transparent 40%), radial-gradient(circle at 92% 20%, rgba(31, 95, 115, 0.45) 0%, transparent 42%), radial-gradient(circle at 25% 88%, rgba(16, 62, 74, 0.52) 0%, transparent 46%), radial-gradient(circle at 82% 85%, rgba(30, 58, 52, 0.48) 0%, transparent 44%), #0a1015",
      }}
    >
      <div className="relative z-10 w-full max-w-5xl flex flex-col items-center lg:grid lg:grid-cols-12 gap-7 lg:gap-12 lg:items-center">
        {/* Left Institutional Showcase (Desktop only) */}
        <section className="hidden lg:flex lg:col-span-7 flex-col items-start">
          <div className="flex items-center gap-3.5 mb-8">
            <div className="h-12 w-12 rounded-2xl bg-white/[0.12] border border-white/20 flex items-center justify-center shrink-0 backdrop-blur-md">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-2xl font-bold tracking-tight text-white leading-none">
                VCET
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/55 mt-1">
                No Due Clearance Portal
              </div>
            </div>
          </div>

          <h1 className="text-3xl sm:text-4xl xl:text-[42px] font-semibold tracking-tight leading-[1.18] text-white max-w-lg">
            Velalar College of
            <br />
            <span className="text-white/60">Engineering &amp; Technology</span>
          </h1>

          <div className="h-px w-16 bg-white/20 my-6" />

          <p className="text-sm text-white/55 leading-relaxed max-w-md">
            Autonomous Institution · Affiliated to Anna University · Erode
          </p>

          <div className="mt-10 space-y-4 w-full max-w-sm">
            {[
              { step: "01", title: "Subject Staff Approval", desc: "Real-time review per course" },
              { step: "02", title: "Fee Verification", desc: "Synced with Cashier, Advisor & HOD" },
              { step: "03", title: "Final No-Due Clearance", desc: "Instant official clearance status" },
            ].map((item) => (
              <div key={item.step} className="flex items-start gap-4">
                <span className="mt-0.5 text-[11px] font-mono font-semibold text-white/45 tracking-wider">
                  {item.step}
                </span>
                <div className="border-l border-white/15 pl-4">
                  <div className="text-sm font-semibold text-white/90 leading-tight">
                    {item.title}
                  </div>
                  <div className="text-xs text-white/45 mt-1">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right Floating Dark Liquid Glass Card */}
        <main
          className="relative overflow-hidden lg:col-span-5 w-full max-w-[380px] sm:max-w-[420px] lg:ml-auto rounded-[24px] sm:rounded-[28px] bg-black/25 border border-white/15 p-6 sm:p-8"
          style={{
            backdropFilter: "blur(18px) saturate(140%)",
            WebkitBackdropFilter: "blur(18px) saturate(140%)",
            boxShadow:
              "0 24px 60px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.18)",
          }}
        >
          {/* Specular Top Glass Edge Sheen */}
          <span
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"
            aria-hidden="true"
          />
          {/* Subtle Top Ambient Spotlight inside card */}
          <span
            className="pointer-events-none lg:hidden absolute inset-x-0 top-0 h-36 opacity-70"
            style={{
              background:
                "radial-gradient(ellipse 65% 80% at 50% 0%, rgba(255, 255, 255, 0.14) 0%, transparent 72%)",
            }}
            aria-hidden="true"
          />

          <div className="relative mb-6">
            {/* Peak Minimal Centered Emblem (Mobile) */}
            <div className="lg:hidden flex flex-col items-center text-center mb-5">
              <div className="relative h-12 w-12 rounded-2xl bg-white/10 border border-white/20 shadow-[0_12px_32px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.3)] flex items-center justify-center mb-3.5">
                <GraduationCap className="h-6 w-6 text-white" strokeWidth={1.75} />
              </div>
              <div className="text-[17px] font-semibold tracking-[0.22em] text-white leading-none pl-[0.22em]">
                VCET
              </div>
              <div className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/50 mt-2">
                No Due Clearance Portal
              </div>
              <div className="mt-5 h-px w-full bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            </div>

            <h2 className="text-xl font-bold tracking-tight text-white text-center lg:text-left">
              Sign in
            </h2>
            <p className="text-xs text-white/55 mt-1 text-center lg:text-left">
              Enter your institutional credentials to continue.
            </p>
          </div>

          {/* Segmented Glass Toggle */}
          <div className="mb-6 grid grid-cols-2 rounded-xl bg-white/[0.08] border border-white/10 p-1">
            <button
              type="button"
              onClick={() => setIsStaffMode(false)}
              className={`rounded-lg py-2.5 sm:py-2 text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                !isStaffMode
                  ? "bg-white/20 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]"
                  : "text-white/55 hover:text-white/85"
              }`}
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => setIsStaffMode(true)}
              className={`rounded-lg py-2.5 sm:py-2 text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                isStaffMode
                  ? "bg-white/20 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]"
                  : "text-white/55 hover:text-white/85"
              }`}
            >
              Staff / Admin
            </button>
          </div>

          {serverError && (
            <div
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-400/30 bg-red-500/15 px-3.5 py-2.5 text-xs font-medium text-red-200"
              role="alert"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-300" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div>
              <label
                className="block text-[11px] font-semibold uppercase tracking-wider text-white/60 mb-1.5"
                htmlFor="login-email"
              >
                {isStaffMode ? "Institutional Email" : "Register Number"}
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
                <input
                  id="login-email"
                  type="text"
                  {...register("email")}
                  placeholder={isStaffMode ? "name@vcet.ac.in" : "732923AMR037"}
                  autoComplete="username"
                  className={`w-full rounded-xl border bg-white/10 py-2.5 pl-10 pr-3.5 text-base sm:text-sm text-white placeholder:text-white/35 outline-none transition-all focus:bg-white/15 focus:ring-2 ${
                    errors.email
                      ? "border-red-400/50 focus:ring-red-400/40"
                      : "border-white/15 focus:border-white/35 focus:ring-white/15"
                  }`}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs font-medium text-red-300" role="alert">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label
                className="block text-[11px] font-semibold uppercase tracking-wider text-white/60 mb-1.5"
                htmlFor="login-password"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  {...register("password")}
                  placeholder="••••••••••••"
                  autoComplete="current-password"
                  className={`w-full rounded-xl border bg-white/10 py-2.5 pl-10 pr-10 text-base sm:text-sm text-white placeholder:text-white/35 outline-none transition-all focus:bg-white/15 focus:ring-2 ${
                    errors.password
                      ? "border-red-400/50 focus:ring-red-400/40"
                      : "border-white/15 focus:border-white/35 focus:ring-white/15"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors p-0.5 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs font-medium text-red-300" role="alert">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between pt-0.5 text-xs">
              <label className="inline-flex items-center gap-2 text-white/65 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-white/30 bg-white/10 accent-white cursor-pointer"
                />
                <span>Remember me</span>
              </label>
              <span className="font-medium text-white/70 hover:text-white cursor-pointer">
                Forgot password?
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white text-slate-950 hover:bg-white/90 active:scale-[0.985] disabled:opacity-60 disabled:cursor-not-allowed font-semibold text-sm py-3 px-4 transition-all cursor-pointer shadow-[0_8px_24px_-6px_rgba(255,255,255,0.22)]"
            >
              {submitting ? (
                <>
                  <ButtonSpinner />
                  <span>Signing in…</span>
                </>
              ) : (
                <>
                  <span>Continue</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-center gap-1.5 text-[11px] text-white/45 text-center">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            <span className="sm:hidden">AY 2023–2027 · VCET, Erode</span>
            <span className="hidden sm:inline">AY 2023–2027 · Velalar College of Engineering &amp; Technology</span>
          </div>
        </main>
      </div>
    </div>
  );
}
