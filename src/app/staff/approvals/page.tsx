"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import { getStaffApprovals, getStaffSubjects, PendingPair, DecidedApproval, DecisionStatus, decideApproval, bulkDecideApprovals, revertStaffApproval, StaffSubject } from "@/lib/staff-api";
import { ApiError } from "@/lib/api";
import { Search, RefreshCw, Check, X, CheckSquare, Undo2 } from "lucide-react";
import { PageHeader, Badge, Button, Input } from "@/components/ui/controls";
import { Modal } from "@/components/ui/overlays";
import { TableSkeleton, EmptyState, ErrorState, Pagination, ButtonSpinner } from "@/components/ui/feedback";  import { StatusBadge } from "@/components/ui/status";

import { ApprovalFilterBar, TabCountMap } from "@/components/approvals/ApprovalFilterBar";

type Row = PendingPair | DecidedApproval;

function isDecided(row: Row): row is DecidedApproval {
  return row.status !== "PENDING";
}

export default function StaffApprovalsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [counts, setCounts] = useState<TabCountMap>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [subjects, setSubjects] = useState<Array<{ id: string; code: string; name: string }>>([]);
  const [statusFilter, setStatusFilter] = useState<"pending" | "approved" | "rejected" | "decided">("pending");
  const [currentPage, setCurrentPage] = useState(1);

  const [acting, setActing] = useState<PendingPair | null>(null);
  const [decision, setDecision] = useState<"APPROVED" | "REJECTED">("APPROVED");
  const [remarks, setRemarks] = useState("");
  const [remarksError, setRemarksError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [revertingKey, setRevertingKey] = useState<string | null>(null);

  // Multi-select state
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [bulkSubmitting, setBulkSubmitting] = useState(false);

  // Load staff assigned subjects for filtering
  useEffect(() => {
    getStaffSubjects({ page: 1, limit: 100 })
      .then((res) => setSubjects(res.data.map((s) => ({ id: s.id, code: s.code, name: s.name }))))
      .catch(() => setSubjects([]));
  }, []);

  const fetchTabCounts = useCallback(async (searchQuery: string, subId: string) => {
    try {
      const q = searchQuery || undefined;
      const sId = subId || undefined;
      const [p, a, r, d] = await Promise.all([
        getStaffApprovals({ status: "pending", limit: 1, search: q, subjectId: sId }),
        getStaffApprovals({ status: "approved", limit: 1, search: q, subjectId: sId }),
        getStaffApprovals({ status: "rejected", limit: 1, search: q, subjectId: sId }),
        getStaffApprovals({ status: "decided", limit: 1, search: q, subjectId: sId }),
      ]);
      setCounts({
        pending: p.meta.total,
        approved: a.meta.total,
        rejected: r.meta.total,
        decided: d.meta.total,
      });
    } catch {
      // Ignore count fetch errors
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const searchQuery = search.trim();
      const res = await getStaffApprovals({
        page: currentPage,
        limit: 20,
        search: searchQuery || undefined,
        subjectId: subjectFilter || undefined,
        status: statusFilter,
      });
      setRows(res.data);
      setMeta(res.meta);
      fetchTabCounts(searchQuery, subjectFilter);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load approvals.");
    } finally {
      setLoading(false);
    }
  }, [currentPage, search, subjectFilter, statusFilter, fetchTabCounts]);

  useEffect(() => {
    const t = setTimeout(load, search ? 300 : 0);
    return () => clearTimeout(t);
  }, [load, search]);

  // Clear selections when page, filter, or rows change
  useEffect(() => {
    setSelectedKeys(new Set());
  }, [currentPage, statusFilter, subjectFilter]);

  const pendingRows = useMemo(() => {
    return rows.filter((r): r is PendingPair => !isDecided(r));
  }, [rows]);

  const allPendingSelected = useMemo(() => {
    if (pendingRows.length === 0) return false;
    return pendingRows.every((r) => selectedKeys.has(`${r.student.id}-${r.subject.id}`));
  }, [pendingRows, selectedKeys]);

  const toggleSelectAll = () => {
    if (allPendingSelected) {
      setSelectedKeys(new Set());
    } else {
      const next = new Set<string>();
      pendingRows.forEach((r) => next.add(`${r.student.id}-${r.subject.id}`));
      setSelectedKeys(next);
    }
  };

  const toggleRow = (key: string) => {
    const next = new Set(selectedKeys);
    if (next.has(key)) {
      next.delete(key);
    } else {
      next.add(key);
    }
    setSelectedKeys(next);
  };

  const handleBulkApprove = async () => {
    const toApprove = pendingRows.filter((r) => selectedKeys.has(`${r.student.id}-${r.subject.id}`));
    if (toApprove.length === 0) return;

    setBulkSubmitting(true);
    try {
      const res = await bulkDecideApprovals(
        toApprove.map((r) => ({
          studentId: r.student.id,
          subjectId: r.subject.id,
          decision: "APPROVED",
        }))
      );
      setNotice(`Successfully approved ${res.approved} student${res.approved !== 1 ? "s" : ""}.`);
      setTimeout(() => setNotice(null), 5000);
      setSelectedKeys(new Set());
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to bulk approve students.");
    } finally {
      setBulkSubmitting(false);
    }
  };

  const openDecision = (row: PendingPair, d: "APPROVED" | "REJECTED") => {
    setActing(row);
    setDecision(d);
    setRemarks("");
    setRemarksError(null);
  };

  const handleDecide = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!acting) return;
    if (decision === "REJECTED" && remarks.trim().length === 0) {
      setRemarksError("Please provide a reason for rejection.");
      return;
    }
    setSubmitting(true);
    try {
      await decideApproval({
        studentId: acting.student.id,
        subjectId: acting.subject.id,
        decision,
        remarks: remarks.trim() || null,
      });
      setActing(null);
      setNotice(
        `${acting.student.user.firstName} ${acting.student.user.lastName} ${decision === "APPROVED" ? "approved" : "rejected"}.`
      );
      setTimeout(() => setNotice(null), 5000);
      load();
    } catch (err) {
      setRemarksError(err instanceof ApiError ? err.message : "Failed to record decision.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevert = async (studentId: string, subjectId: string, studentName: string) => {
    if (!confirm(`Are you sure you want to revert the decision for ${studentName}? This student will return to the pending list.`)) {
      return;
    }
    const key = `${studentId}-${subjectId}`;
    setRevertingKey(key);
    setError(null);
    try {
      await revertStaffApproval({ studentId, subjectId });
      setNotice(`Decision for ${studentName} was reverted to pending.`);
      setTimeout(() => setNotice(null), 5000);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to revert approval.");
    } finally {
      setRevertingKey(null);
    }
  };

  return (
    <div>
      <PageHeader
        breadcrumb="Staff / Approvals"
        title="Student Approvals"
        description="Review and decide subject clearances for your assigned students."
        actions={
          <Button variant="secondary" onClick={load}>
            <RefreshCw style={{ width: 14, height: 14 }} />
            Refresh
          </Button>
        }
      />

      {notice && (
        <div className="nd-alert nd-alert-success" role="status">
          <Check style={{ width: 16, height: 16, flexShrink: 0 }} />
          <span>{notice}</span>
        </div>
      )}

      <ApprovalFilterBar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setCurrentPage(1);
        }}
        statusFilter={statusFilter}
        onStatusChange={(val) => {
          setStatusFilter(val as "pending" | "approved" | "rejected" | "decided");
          setCurrentPage(1);
        }}
        counts={counts}
      >
        <select
          className="nd-select"
          style={{ width: "auto", minWidth: 170 }}
          value={subjectFilter}
          onChange={(e) => {
            setSubjectFilter(e.target.value);
            setCurrentPage(1);
          }}
          aria-label="Filter by subject"
        >
          <option value="">All My Subjects</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.code} · {s.name}
            </option>
          ))}
        </select>
      </ApprovalFilterBar>

      {statusFilter === "pending" && pendingRows.length > 0 && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "rgba(255, 255, 255, 0.06)",
            border: "1px solid rgba(255, 255, 255, 0.14)",
            borderRadius: 14,
            padding: "10px 16px",
            marginBottom: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <input
              type="checkbox"
              id="select-all-pending"
              checked={allPendingSelected}
              onChange={toggleSelectAll}
              style={{ width: 16, height: 16, cursor: "pointer", accentColor: "#38bdf8" }}
            />
            <label
              htmlFor="select-all-pending"
              style={{ fontSize: 13.5, fontWeight: 500, color: "rgba(255, 255, 255, 0.85)", cursor: "pointer" }}
            >
              {selectedKeys.size > 0
                ? `${selectedKeys.size} of ${pendingRows.length} selected`
                : "Select All Pending"}
            </label>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={handleBulkApprove}
            disabled={selectedKeys.size === 0 || bulkSubmitting}
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            {bulkSubmitting && <ButtonSpinner />}
            <CheckSquare style={{ width: 14, height: 14 }} />
            Approve Selected ({selectedKeys.size})
          </Button>
        </div>
      )}

      {error && !loading && (
        <div className="nd-card" style={{ marginBottom: 16 }}>
          <ErrorState message={error} onRetry={load} />
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={8} cols={4} />
      ) : rows.length === 0 ? (
        <div className="nd-table-card">
          <EmptyState
            title={statusFilter === "pending" ? "No students awaiting review" : "No records found"}
            description={
              statusFilter === "pending"
                ? "Students appear here once all of their subjects are staff-approved."
                : "No approval records match the current filters."
            }
          />
        </div>
      ) : (
        <div className="nd-table-card">
          <div className="nd-table-scroll">
            <table className="nd-table" data-testid="advisor-approvals-table">
              <thead>
                <tr>
                  {statusFilter === "pending" && (
                    <th style={{ width: 40, textAlign: "center" }}>
                      <input
                        type="checkbox"
                        checked={allPendingSelected}
                        onChange={toggleSelectAll}
                        style={{ cursor: "pointer", accentColor: "#38bdf8" }}
                        aria-label="Select all"
                      />
                    </th>
                  )}
                  <th>Student</th>
                  <th>Classroom</th>
                  <th>Subject</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Decision</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const key = isDecided(row) ? row.id : `${row.student.id}-${row.subject.id}`;
                  const isSelected = selectedKeys.has(key);
                  return (
                    <tr
                      key={key}
                      style={isSelected ? { backgroundColor: "rgba(56, 189, 248, 0.12)" } : undefined}
                    >
                      {statusFilter === "pending" && !isDecided(row) && (
                        <td style={{ width: 40, textAlign: "center" }}>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleRow(key)}
                            style={{ cursor: "pointer", accentColor: "#2563eb" }}
                            aria-label={`Select ${row.student.user.firstName}`}
                          />
                        </td>
                      )}
                      {statusFilter === "pending" && isDecided(row) && <td></td>}
                      <td>
                        <div className="nd-user-cell">
                          <div className="nd-avatar" aria-hidden="true">
                            {row.student.user.firstName[0]}{row.student.user.lastName[0]}
                          </div>
                          <div>
                            <div className="nd-cell-primary">
                              {row.student.user.firstName} {row.student.user.lastName}
                            </div>
                            <div className="nd-cell-secondary" style={{ fontFamily: "monospace", fontSize: 11.5 }}>
                              {row.student.registerNumber}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="nd-cell-secondary">
                        {row.student.classroom.name}
                      </td>
                      <td>
                        <span style={{ fontWeight: 600, color: "#ffffff" }}>
                          {row.subject ? row.subject.code : "—"}
                        </span>
                        {row.subject && (
                          <div className="nd-cell-secondary" style={{ fontSize: 12 }}>
                            {row.subject.name}
                          </div>
                        )}
                      </td>
                      <td>
                        <StatusBadge status={row.status} />
                      </td>
                      <td style={{ textAlign: "right" }}>
                        {isDecided(row) ? (
                          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, justifyContent: "flex-end" }}>
                            <span className="nd-cell-secondary" style={{ fontSize: 12.5 }}>
                              {new Date(row.updatedAt).toLocaleDateString("en-IN")}
                            </span>
                            {row.subject && (
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() =>
                                  handleRevert(
                                    row.student.id,
                                    row.subject!.id,
                                    `${row.student.user.firstName} ${row.student.user.lastName}`
                                  )
                                }
                                disabled={revertingKey === `${row.student.id}-${row.subject.id}`}
                                aria-label={`Revert approval for ${row.student.user.firstName}`}
                                title="Revert decision back to pending"
                              >
                                {revertingKey === `${row.student.id}-${row.subject.id}` ? (
                                  <ButtonSpinner />
                                ) : (
                                  <Undo2 style={{ width: 13, height: 13 }} />
                                )}
                                Revert
                              </Button>
                            )}
                          </div>
                        ) : (
                          <div style={{ display: "inline-flex", gap: 6 }}>
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => openDecision(row, "APPROVED")}
                              aria-label={`Approve ${row.student.user.firstName}`}
                              data-testid="advisor-approval-action"
                            >
                              <Check style={{ width: 13, height: 13 }} />
                              Approve
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => openDecision(row, "REJECTED")}
                              aria-label={`Reject ${row.student.user.firstName}`}
                            >
                              <X style={{ width: 13, height: 13 }} />
                              Reject
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination page={meta.page} totalPages={meta.totalPages} total={meta.total} unit="records" onChange={setCurrentPage} />
        </div>
      )}

      {acting && (
        <Modal
          title={`Confirm ${decision === "APPROVED" ? "approval" : "rejection"}`}
          description={`${acting.student.user.firstName} ${acting.student.user.lastName} (${acting.student.registerNumber}) · ${1} subject${1 !== 1 ? "s" : ""} staff-approved`}
          onClose={() => setActing(null)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setActing(null)}>Cancel</Button>
              <Button
                type="submit"
                form="advisor-decision-form"
                variant={decision === "APPROVED" ? "primary" : "danger"}
                disabled={submitting}
              >
                {submitting && <ButtonSpinner />}
                {submitting ? "Saving..." : decision === "APPROVED" ? "Confirm Approval" : "Confirm Rejection"}
              </Button>
            </>
          }
        >
          <form id="advisor-decision-form" onSubmit={handleDecide} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", gap: 8 }} role="group" aria-label="Decision">
              <Button
                type="button"
                variant={decision === "APPROVED" ? "primary" : "secondary"}
                onClick={() => { setDecision("APPROVED"); setRemarksError(null); }}
              >
                <Check style={{ width: 14, height: 14 }} /> Approve
              </Button>
              <Button
                type="button"
                variant={decision === "REJECTED" ? "danger" : "secondary"}
                onClick={() => { setDecision("REJECTED"); setRemarksError(null); }}
              >
                <X style={{ width: 14, height: 14 }} /> Reject
              </Button>
            </div>
            <Input
              label={decision === "REJECTED" ? "Rejection reason (required)" : "Remarks (optional)"}
              placeholder={decision === "REJECTED" ? "e.g. Attendance below requirement" : "Optional note"}
              value={remarks}
              maxLength={500}
              onChange={(e) => { setRemarks(e.target.value); setRemarksError(null); }}
              error={remarksError ?? undefined}
              autoComplete="off"
            />
          </form>
        </Modal>
      )}
    </div>
  );
}
