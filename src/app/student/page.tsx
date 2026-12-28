"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  getStudentDashboard,
  getStudentStatus,
  StudentDashboardData,
  StudentStatusSnapshot,
} from "@/lib/student-api";
import { ApiError } from "@/lib/api";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  RefreshCw,
  ArrowRight,
  ChevronRight,
  Check,
  UserRound,
  XCircle,
} from "lucide-react";
import { PageLoader, ErrorState, EmptyState } from "@/components/ui/feedback";

export default function StudentDashboardPage() {
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [status, setStatus] = useState<StudentStatusSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    setError(null);
    if (isRefresh) setRefreshing(true);
    try {
      const [res, statusRes] = await Promise.all([getStudentDashboard(), getStudentStatus()]);
      setData(res);
      setStatus(statusRes);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load dashboard.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <PageLoader label="Loading your dashboard…" />;

  if (error || !data || !data.student || !status) {
    return (
      <div
        data-testid="student-dashboard"
        className="rounded-2xl bg-white/10 backdrop-blur-xl border border-white/15 p-6 shadow-[0_16px_40px_rgba(0,0,0,0.3)]"
      >
        <ErrorState message={error ?? "Student record not found"} onRetry={() => load(true)} />
      </div>
    );
  }

  const { student, subjects } = data;
  const approvalPct = subjects.total > 0 ? Math.round((subjects.approved / subjects.total) * 100) : 0;
  const verified = status.finalVerification.verified;

  const staffAllApproved =
    status.staffStage.total > 0 &&
    status.staffStage.approved === status.staffStage.total &&
    status.staffStage.rejected === 0;
  const staffState: "done" | "rejected" | "pending" =
    status.staffStage.rejected > 0
      ? "rejected"
      : staffAllApproved
      ? "done"
      : "pending";
  const feeState: "done" | "rejected" | "pending" = status.feeStage.satisfied ? "done" : "pending";
  const advisorState: "done" | "rejected" | "pending" =
    status.advisorStage.decision === "APPROVED"
      ? "done"
      : status.advisorStage.decision === "REJECTED"
      ? "rejected"
      : "pending";
  const hodState: "done" | "rejected" | "pending" =
    status.hodStage.decision === "APPROVED"
      ? "done"
      : status.hodStage.decision === "REJECTED"
      ? "rejected"
      : "pending";

  const hasRejection =
    status.staffStage.rejected > 0 ||
    status.advisorStage.decision === "REJECTED" ||
    status.hodStage.decision === "REJECTED";

  const verificationRows: Array<{ label: string; badge: string; state: "done" | "rejected" | "pending" }> = [
    {
      label:
        status.staffStage.total === 0
          ? "Staff Review — No subjects assigned"
          : `Staff Review — ${status.staffStage.approved} of ${status.staffStage.total} Approved`,
      badge:
        status.staffStage.rejected > 0
          ? `${status.staffStage.rejected} Rejected`
          : staffAllApproved
          ? "Approved"
          : status.staffStage.total === 0
          ? "Not Started"
          : `${status.staffStage.pending} Pending`,
      state: staffState,
    },
    {
      label: status.feeStage.satisfied
        ? "Fee Verification — Verified"
        : "Fee Verification — Pending",
      badge: status.feeStage.satisfied ? "Verified" : "Pending",
      state: feeState,
    },
    {
      label:
        status.advisorStage.decision === "APPROVED"
          ? "Advisor Approval — Approved"
          : status.advisorStage.decision === "REJECTED"
          ? "Advisor Approval — Rejected"
          : "Advisor Approval — Pending",
      badge:
        status.advisorStage.decision === "APPROVED"
          ? "Approved"
          : status.advisorStage.decision === "REJECTED"
          ? "Rejected"
          : "Pending",
      state: advisorState,
    },
    {
      label:
        status.hodStage.decision === "APPROVED"
          ? "HOD Approval — Approved"
          : status.hodStage.decision === "REJECTED"
          ? "HOD Approval — Rejected"
          : "HOD Approval — Pending",
      badge:
        status.hodStage.decision === "APPROVED"
          ? "Approved"
          : status.hodStage.decision === "REJECTED"
          ? "Rejected"
          : "Pending",
      state: hodState,
    },
  ];

  const overallTone =
    status.finalVerification.state === "COMPLETE"
      ? "complete"
      : hasRejection
      ? "rejected"
      : status.finalVerification.state === "READY"
      ? "ready"
      : "pending";

  const overallLabel =
    status.finalVerification.state === "COMPLETE"
      ? "Final clearance complete"
      : hasRejection
      ? "Action required"
      : status.finalVerification.state === "READY"
      ? "Ready for final verification"
      : status.staffStage.total === 0
      ? "Not started"
      : "Verification in progress";

  return (
    <div data-testid="student-dashboard" className="space-y-5 sm:space-y-6">
      {/* Hero Banner Card */}
      <section className="rounded-[24px] bg-white/10 backdrop-blur-2xl border border-white/15 shadow-[0_20px_50px_-16px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.2)] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-[30px] font-bold tracking-tight text-white leading-tight">
            Welcome, {student.user.firstName} {student.user.lastName}.
          </h1>
          <p className="text-sm text-white/60 mt-1.5 font-medium">
            {student.registerNumber} · {student.classroom.name} · Batch {student.classroom.batch}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-lg bg-sky-500/20 border border-sky-400/35 px-2.5 py-1 text-xs font-bold text-sky-200 tracking-wide">
              {student.classroom.department.code}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-medium text-white/85">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400" aria-hidden="true" />
              {student.classroom.department.name}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border ${
                student.user.isActive
                  ? "bg-emerald-500/20 border-emerald-400/35 text-emerald-200"
                  : "bg-white/10 border-white/15 text-white/60"
              }`}
            >
              {student.user.isActive ? (
                <Check className="h-3 w-3 text-emerald-300" />
              ) : (
                <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
              )}
              {student.user.isActive ? "Enrolled" : "Inactive"}
            </span>
            {verified && (
              <span
                data-testid="final-verification-status"
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/35 px-3 py-1 text-xs font-semibold text-emerald-200"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                Final Verified
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => load(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/[0.18] border border-white/[0.18] px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-all cursor-pointer shrink-0 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </section>

      {/* Three KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
        {/* Card A: Subjects */}
        <div className="rounded-[22px] bg-white/10 backdrop-blur-2xl border border-white/15 shadow-[0_20px_50px_-16px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.2)] p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-white/70">Subjects</span>
            <span className="h-10 w-10 rounded-xl bg-white/10 border border-white/15 text-white flex items-center justify-center">
              <BookOpen className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-3 text-4xl font-bold tracking-tight text-white tabular-nums">
            {subjects.total}
          </div>
          <div className="mt-2 text-xs font-medium text-white/60">
            {subjects.total === 0
              ? "No subjects assigned yet"
              : `${subjects.approved} approved · ${subjects.pending} pending`}
          </div>
          <div className="mt-3.5 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-sky-400 transition-all duration-500"
              style={{ width: `${approvalPct}%` }}
            />
          </div>
        </div>

        {/* Card B: Approved */}
        <div className="rounded-[22px] bg-white/10 backdrop-blur-2xl border border-white/15 shadow-[0_20px_50px_-16px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.2)] p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-white/70">Approved</span>
            <span className="h-10 w-10 rounded-xl bg-white/10 border border-white/15 text-emerald-300 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-3 text-4xl font-bold tracking-tight text-white tabular-nums">
            {subjects.approved}
          </div>
          <div className="mt-2 text-xs font-medium text-white/60">
            {subjects.approved} of {subjects.total} Cleared · {approvalPct}%
          </div>
          <div className="mt-3.5 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all duration-500"
              style={{ width: `${approvalPct}%` }}
            />
          </div>
        </div>

        {/* Card C: Pending */}
        <div className="rounded-[22px] bg-white/10 backdrop-blur-2xl border border-white/15 shadow-[0_20px_50px_-16px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.2)] p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-white/70">Pending</span>
            <span className="h-10 w-10 rounded-xl bg-white/10 border border-white/15 text-white/80 flex items-center justify-center">
              <Clock className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-3 text-4xl font-bold tracking-tight text-white tabular-nums">
            {subjects.pending}
          </div>
          <div className="mt-2 text-xs font-medium text-white/60">
            {subjects.rejected > 0
              ? `${subjects.rejected} rejected · action needed`
              : "Awaiting staff review"}
          </div>
          <div className="mt-3.5 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-sky-300 transition-all duration-500"
              style={{
                width:
                  subjects.total > 0
                    ? `${Math.round((subjects.pending / subjects.total) * 100)}%`
                    : "0%",
              }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Row: 3:2 Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-5">
        {/* Left Card: Verification status (3 cols) */}
        <section className="lg:col-span-3 rounded-[24px] bg-white/10 backdrop-blur-2xl border border-white/15 shadow-[0_20px_50px_-16px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.2)] p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[17px] font-bold text-white">Verification status</h2>
              <p className="text-xs text-white/60 mt-0.5">
                Current stage of your clearance workflow.
              </p>
            </div>
            <Link
              href="/student/status"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-300 hover:text-sky-200 no-underline shrink-0"
            >
              Details
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-5 divide-y divide-white/10">
            {verificationRows.map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-3 py-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`h-6 w-6 rounded-full flex items-center justify-center shrink-0 border ${
                      item.state === "done"
                        ? "bg-emerald-500/20 border-emerald-400/35 text-emerald-300"
                        : item.state === "rejected"
                        ? "bg-red-500/20 border-red-400/35 text-red-300"
                        : "bg-white/10 border-white/15 text-white/55"
                    }`}
                  >
                    {item.state === "done" ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : item.state === "rejected" ? (
                      <XCircle className="h-3.5 w-3.5" />
                    ) : (
                      <Clock className="h-3 w-3" />
                    )}
                  </span>
                  <span
                    className={`text-sm font-medium truncate ${
                      item.state === "done"
                        ? "text-white/95"
                        : item.state === "rejected"
                        ? "text-red-200"
                        : "text-white/65"
                    }`}
                  >
                    {item.label}
                  </span>
                </div>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold border shrink-0 ${
                    item.state === "done"
                      ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-200"
                      : item.state === "rejected"
                      ? "bg-red-500/15 border-red-400/30 text-red-200"
                      : "bg-white/[0.08] border-white/15 text-white/60"
                  }`}
                >
                  {item.badge}
                </span>
              </div>
            ))}

            {/* Overall Row */}
            <div className="flex items-center justify-between gap-3 pt-4">
              <span className="text-sm font-semibold text-white/75">Overall</span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border ${
                  overallTone === "complete" || overallTone === "ready"
                    ? "bg-emerald-500/20 border-emerald-400/35 text-emerald-200"
                    : overallTone === "rejected"
                    ? "bg-red-500/20 border-red-400/35 text-red-200"
                    : "bg-sky-500/20 border-sky-400/35 text-sky-200"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    overallTone === "complete" || overallTone === "ready"
                      ? "bg-emerald-400"
                      : overallTone === "rejected"
                      ? "bg-red-400"
                      : "bg-sky-400"
                  }`}
                  aria-hidden="true"
                />
                {overallLabel}
              </span>
            </div>
          </div>
        </section>

        {/* Right Card: Quick links (2 cols) */}
        <section className="lg:col-span-2 rounded-[24px] bg-white/10 backdrop-blur-2xl border border-white/15 shadow-[0_20px_50px_-16px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.2)] p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-[17px] font-bold text-white">Quick links</h2>
            <p className="text-xs text-white/60 mt-0.5">Your records.</p>

            <div className="mt-4 space-y-2.5">
              <Link
                href="/student/subjects"
                className="flex items-center justify-between rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 px-4 py-3.5 transition-all no-underline"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="h-9 w-9 rounded-xl bg-white/10 border border-white/15 text-sky-300 flex items-center justify-center shrink-0">
                    <BookOpen className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white">My subjects</div>
                    <div className="text-xs text-white/60">{subjects.total} in classroom</div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-white/45 shrink-0" />
              </Link>

              <Link
                href="/student/profile"
                className="flex items-center justify-between rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 px-4 py-3.5 transition-all no-underline"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="h-9 w-9 rounded-xl bg-white/10 border border-white/15 text-sky-300 flex items-center justify-center shrink-0">
                    <UserRound className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white">My profile</div>
                    <div className="text-xs text-white/60 font-mono truncate">
                      {student.registerNumber}
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-white/45 shrink-0" />
              </Link>
            </div>
          </div>
        </section>
      </div>

      {subjects.total === 0 && (
        <div className="rounded-[20px] bg-white/10 backdrop-blur-xl border border-white/15 p-4">
          <EmptyState
            title="Getting started"
            description="Your subjects will appear here once your classroom is set up."
          />
        </div>
      )}
    </div>
  );
}
