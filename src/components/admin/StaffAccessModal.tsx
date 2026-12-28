"use client";

import React, { useState } from "react";
import { Briefcase, BookOpen, ShieldCheck } from "lucide-react";
import {
  Department,
  SafeUser,
  enableUserStaffProfile,
  disableUserStaffProfile,
} from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { Modal } from "@/components/ui/overlays";
import { Button, Badge } from "@/components/ui/controls";

interface StaffAccessModalProps {
  user: SafeUser;
  departments: Department[];
  onClose: () => void;
  onSuccess: () => void;
}

export default function StaffAccessModal({
  user,
  departments,
  onClose,
  onSuccess,
}: StaffAccessModalProps) {
  const existing = user.staffProfile ?? null;
  const mappingCount = existing?._count?.subjectStaff ?? 0;

  const [employeeCode, setEmployeeCode] = useState("");
  const [designation, setDesignation] = useState(
    user.role === "HOD" ? "Professor & HOD" : "Assistant Professor"
  );
  const [departmentId, setDepartmentId] = useState(user.departmentId ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEnable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (employeeCode.trim().length < 2) {
      setError("Employee code must be at least 2 characters.");
      return;
    }
    if (designation.trim().length < 2) {
      setError("Designation must be at least 2 characters.");
      return;
    }
    if (!departmentId) {
      setError("Please select a department.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await enableUserStaffProfile(user.id, {
        employeeCode: employeeCode.trim(),
        designation: designation.trim(),
        departmentId,
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to enable staff access.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDisable = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await disableUserStaffProfile(user.id);
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to disable staff access.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title={existing ? "Manage Teaching Staff Access" : "Enable Teaching Staff Access"}
      description={`${user.firstName} ${user.lastName} · ${user.role} (${user.email})`}
      onClose={onClose}
      footer={
        existing ? (
          <>
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
            <Button
              variant="danger"
              onClick={handleDisable}
              disabled={submitting || mappingCount > 0}
            >
              {submitting ? "Disabling…" : "Disable Staff Access"}
            </Button>
          </>
        ) : (
          <>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" form="staff-access-form" disabled={submitting}>
              {submitting ? "Enabling…" : "Enable Staff Access"}
            </Button>
          </>
        )
      }
    >
      {error && (
        <div className="nd-alert nd-alert-error" role="alert" style={{ marginBottom: 14 }}>
          <span>{error}</span>
        </div>
      )}

      {existing ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "12px 14px",
              borderRadius: 14,
              background: "rgba(52, 211, 153, 0.12)",
              border: "1px solid rgba(52, 211, 153, 0.28)",
            }}
          >
            <ShieldCheck style={{ width: 18, height: 18, color: "#6ee7b7", flexShrink: 0 }} />
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.88)" }}>
              <strong>Dual-role enabled.</strong> This {user.role} can perform both{" "}
              {user.role} and Teaching Staff tasks with a single login.
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
              padding: "12px 14px",
              borderRadius: 14,
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            <div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", marginBottom: 4 }}>
                Employee Code
              </div>
              <span className="nd-code">{existing.employeeCode}</span>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", marginBottom: 4 }}>
                Designation
              </div>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,0.9)", fontWeight: 500 }}>
                {existing.designation}
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "10px 14px",
              borderRadius: 14,
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: 13,
                color: "rgba(255,255,255,0.75)",
              }}
            >
              <BookOpen style={{ width: 14, height: 14 }} />
              Active Subject Mappings
            </span>
            <Badge tone={mappingCount > 0 ? "info" : "neutral"}>{mappingCount}</Badge>
          </div>

          {mappingCount > 0 ? (
            <p style={{ fontSize: 12.5, color: "rgba(255,255,255,0.6)", margin: 0 }}>
              Unassign this user from all classroom subjects before disabling Staff Access. Their{" "}
              {user.role} account will remain untouched.
            </p>
          ) : (
            <p style={{ fontSize: 12.5, color: "rgba(255,255,255,0.6)", margin: 0 }}>
              Disabling removes only the teaching staff profile. The primary {user.role} account
              and login remain intact.
            </p>
          )}
        </div>
      ) : (
        <form
          id="staff-access-form"
          onSubmit={handleEnable}
          style={{ display: "flex", flexDirection: "column", gap: 14 }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 10,
              padding: "11px 13px",
              borderRadius: 14,
              background: "rgba(56, 189, 248, 0.1)",
              border: "1px solid rgba(56, 189, 248, 0.24)",
            }}
          >
            <Briefcase style={{ width: 16, height: 16, color: "#7dd3fc", marginTop: 2, flexShrink: 0 }} />
            <p style={{ fontSize: 12.5, color: "rgba(255,255,255,0.82)", margin: 0 }}>
              Attach a teaching staff profile to this {user.role} account so they can be assigned to
              subjects and approve students from the same login — no duplicate account needed.
            </p>
          </div>

          <div>
            <label
              htmlFor="staff-emp-code"
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 600,
                color: "rgba(255,255,255,0.75)",
                marginBottom: 6,
              }}
            >
              Employee Code
            </label>
            <input
              id="staff-emp-code"
              className="nd-input"
              value={employeeCode}
              onChange={(e) => setEmployeeCode(e.target.value)}
              placeholder={user.role === "HOD" ? "e.g. HOD-AIML01" : "e.g. ADV-AIML01"}
              required
              minLength={2}
              autoCapitalize="characters"
            />
          </div>

          <div>
            <label
              htmlFor="staff-designation"
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 600,
                color: "rgba(255,255,255,0.75)",
                marginBottom: 6,
              }}
            >
              Designation
            </label>
            <input
              id="staff-designation"
              className="nd-input"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              placeholder="e.g. Assistant Professor"
              required
              minLength={2}
            />
          </div>

          <div>
            <label
              htmlFor="staff-dept"
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 600,
                color: "rgba(255,255,255,0.75)",
                marginBottom: 6,
              }}
            >
              Home Department
            </label>
            <select
              id="staff-dept"
              className="nd-select"
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              required
            >
              <option value="">Select department…</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.code} — {d.name}
                </option>
              ))}
            </select>
          </div>
        </form>
      )}
    </Modal>
  );
}
