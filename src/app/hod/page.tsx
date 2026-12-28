"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  getHodDashboard,
  getHodApprovals,
  resetHodApprovalsForNextSem,
  HodDashboardData,
} from "@/lib/hod-api";
import { ApiError } from "@/lib/api";
import {
  GraduationCap,
  Users,
  Building2,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  FileSpreadsheet,
  FileText,
  Download,
  Loader2,
  RotateCcw,
  Check,
} from "lucide-react";
import { PageHeader, StatCard, Card, Button, Badge } from "@/components/ui/controls";
import { PageLoader, ErrorState, ActivityList } from "@/components/ui/feedback";
import { humanizeActivity } from "@/lib/activity";
import {
  downloadHodDefaultersReport,
  downloadHodClearanceReport,
  downloadHodDefaultersPdf,
  downloadHodClearancePdf,
} from "@/lib/bulk-api";

const OPERATIONS = [
  { href: "/hod/classrooms", label: "Manage Classrooms", desc: "Batches, semesters and sections", icon: GraduationCap },
  { href: "/hod/advisors", label: "Advisors", desc: "Create and map advisors", icon: Users },
  { href: "/hod/department", label: "Department Profile", desc: "Institutional information", icon: Building2 },
];

export default function HodDashboardPage() {
  const [data, setData] = useState<HodDashboardData | null>(null);
  const [pendingReviews, setPendingReviews] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exportingDefaulters, setExportingDefaulters] = useState(false);
  const [exportingClearance, setExportingClearance] = useState(false);
  const [exportingDefaultersPdf, setExportingDefaultersPdf] = useState(false);
  const [exportingClearancePdf, setExportingClearancePdf] = useState(false);
  const [resettingNextSem, setResettingNextSem] = useState(false);
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
    setError(null);
    try {
      const [res, queue] = await Promise.all([
        getHodDashboard(),
        getHodApprovals({ page: 1, limit: 1, status: "pending" }).catch(() => null),
      ]);
      setData(res);
      setPendingReviews(queue?.meta.total ?? 0);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load department dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleResetForNextSem = async () => {
    const ok = window.confirm(
      "⚠️ RESET ALL APPROVALS FOR NEXT SEMESTER?\n\nThis will reset:\n1. All Subject Staff approvals -> PENDING\n2. All Advisor approvals -> PENDING\n3. All HOD approvals -> PENDING\n4. All Fee clearances & final student No-Due verifications in your department.\n\nAre you sure you want to proceed?"
    );
    if (!ok) return;

    setResettingNextSem(true);
    setError(null);
    try {
      const res = await resetHodApprovalsForNextSem();
      setResetNotice(
        `Successfully reset ${res.resetApprovalsCount} subject/staff approvals, ${res.resetFeesCount} fee verifications, and ${res.resetStudentsCount} students for the next semester.`
      );
      setTimeout(() => setResetNotice(null), 8000);
      await fetchDashboard();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to reset approvals for next semester.");
    } finally {
      setResettingNextSem(false);
    }
  };

  if (loading) return <PageLoader label="Loading department overview…" />;

  if (error || !data) {
    return (
      <div>
        <PageHeader breadcrumb="HOD / Dashboard" title="Dashboard" description="Department overview" />
        <Card>
          <ErrorState message={error ?? "Failed to load dashboard"} onRetry={fetchDashboard} />
        </Card>
      </div>
    );
  }

  const { department, recentActivity } = data;
  const coveragePercent =
    department.counts.classrooms > 0
      ? Math.round((department.counts.assignedClassrooms / department.counts.classrooms) * 100)
      : 0;

  const activities = recentActivity.map((log) => humanizeActivity(log));

  return (
    <div>
      <PageHeader
        breadcrumb="HOD / Dashboard"
        title={department.name}
        description={`${department.code} · Department-scoped overview of classrooms, advisors and students.`}
        actions={
          <div style={{ display: "flex", gap: 8 }}>
            <Button
              variant="secondary"
              onClick={handleResetForNextSem}
              disabled={resettingNextSem}
              style={{ color: "#fca5a5", borderColor: "rgba(248, 113, 113, 0.35)", background: "rgba(239, 68, 68, 0.14)" }}
              title="Reset all student clearances for the next semester"
            >
              {resettingNextSem ? (
                <Loader2 className="nd-spinner" style={{ width: 14, height: 14 }} />
              ) : (
                <RotateCcw style={{ width: 14, height: 14 }} />
              )}
              {resettingNextSem ? "Resetting…" : "Reset All Approvals (Next Sem)"}
            </Button>
            <Button variant="secondary" onClick={fetchDashboard}>
              <RefreshCw style={{ width: 14, height: 14 }} />
              Refresh
            </Button>
            <Link href="/hod/classrooms" className="nd-btn nd-btn-primary">
              Manage Classrooms
            </Link>
          </div>
        }
      />

      <div style={{ marginBottom: 16, display: "flex", gap: 8, flexWrap: "wrap" }}>
        <Badge tone="success">HOD authority active</Badge>
        <Badge tone={pendingReviews > 0 ? "warning" : "success"}>
          {pendingReviews > 0 ? `${pendingReviews} awaiting HOD review` : "Reviews up to date"}
        </Badge>
      </div>

      {resetNotice && (
        <div className="nd-alert nd-alert-success" role="status" style={{ marginBottom: 16 }}>
          <Check style={{ width: 16, height: 16, flexShrink: 0 }} />
          <span>{resetNotice}</span>
        </div>
      )}

      <div className="nd-stat-grid">
        <StatCard
          label="Classrooms"
          value={department.counts.classrooms}
          sub={`${department.counts.assignedClassrooms} assigned · ${department.counts.unassignedClassrooms} unassigned`}
          icon={<GraduationCap style={{ width: 17, height: 17 }} />}
        />
        <StatCard
          label="Advisors"
          value={department.counts.advisors}
          sub={`Active advisors in ${department.code}`}
          icon={<Users style={{ width: 17, height: 17 }} />}
        />
        <StatCard
          label="Advisor Coverage"
          value={`${coveragePercent}%`}
          sub={`${department.counts.assignedClassrooms} of ${department.counts.classrooms} classes mapped`}
          icon={<CheckCircle2 style={{ width: 17, height: 17 }} />}
        />
        <StatCard
          label="Students"
          value={department.counts.students}
          sub={`Enrolled in ${department.code}`}
          icon={<Building2 style={{ width: 17, height: 17 }} />}
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 16 }} className="nd-two-col">
        <Card title="Operations" description="Department management shortcuts.">
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
            {OPERATIONS.map((op) => {
              const Icon = op.icon;
              return (
                <Link
                  key={op.href}
                  href={op.href}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    padding: "12px 14px",
                    background: "rgba(255, 255, 255, 0.08)",
                    border: "1px solid rgba(255, 255, 255, 0.14)",
                    borderRadius: 14,
                    textDecoration: "none",
                  }}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span className="nd-stat-icon" style={{ width: 32, height: 32 }}>
                      <Icon style={{ width: 16, height: 16 }} />
                    </span>
                    <span>
                      <span style={{ display: "block", fontSize: 13.5, fontWeight: 600, color: "#ffffff" }}>
                        {op.label}
                      </span>
                      <span style={{ display: "block", fontSize: 12.5, color: "rgba(255, 255, 255, 0.62)" }}>{op.desc}</span>
                    </span>
                  </span>
                  <ArrowRight style={{ width: 16, height: 16, color: "rgba(255, 255, 255, 0.45)" }} />
                </Link>
              );
            })}
          </div>
        </Card>

        <Card title="Exportable Reports" description="Download the department clearance report as a formatted PDF.">
          <div style={{ marginTop: 12 }}>
            <button
              id="btn-hod-export-clearance-pdf"
              onClick={async () => {
                setExportingClearancePdf(true);
                try {
                  const sub = `${department.name} (${department.code}) · Department Report`;
                  await downloadHodClearancePdf(sub);
                }
                catch { alert("Failed to generate clearance PDF"); }
                finally { setExportingClearancePdf(false); }
              }}
              disabled={exportingClearancePdf}
              className="nd-btn nd-btn-outline"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "14px 16px",
                width: "100%",
                background: "rgba(56, 189, 248, 0.12)",
                textAlign: "left",
                border: "1px solid rgba(125, 211, 252, 0.28)",
                borderRadius: 14,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <FileText style={{ width: 20, height: 20, color: "#7dd3fc" }} />
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: "#ffffff" }}>
                    {exportingClearancePdf ? "Generating PDF…" : "Clearance Report (PDF)"}
                  </div>
                  <div style={{ fontSize: 12, color: "rgba(255, 255, 255, 0.62)" }}>Branded, printable PDF with per-student status indicators</div>
                </div>
              </div>
              {exportingClearancePdf
                ? <Loader2 style={{ width: 16, height: 16, color: "#7dd3fc", animation: "spin 1s linear infinite" }} />
                : <Download style={{ width: 16, height: 16, color: "#7dd3fc" }} />}
            </button>
          </div>
        </Card>



        <Card
          title="Recent department activity"
          description="Latest events within your department scope."
          actions={
            <Link href="/hod/audit-logs" style={{ fontSize: 13, fontWeight: 600, color: "#7dd3fc", textDecoration: "none" }}>
              View all
            </Link>
          }
        >
          <ActivityList items={activities} emptyText="No recent activity recorded for this department." />
        </Card>
      </div>

      <style jsx>{`
        @media (max-width: 900px) {
          .nd-two-col {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
