"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  getHodAdvisors,
  getHodStaffCandidates,
  promoteStaffToAdvisor,
  createAdvisor,
  updateAdvisor,
  assignAdvisorClassroom,
  getHodClassrooms,
  AdvisorUser,
  StaffCandidate,
  Classroom,
  CreateAdvisorPayload,
  PaginationMeta,
} from "@/lib/hod-api";
import { ApiError } from "@/lib/api";
import { Plus, Search, RefreshCw, GraduationCap, UserPlus } from "lucide-react";
import { PageHeader, Badge, Button, Input, Select } from "@/components/ui/controls";
import { Modal } from "@/components/ui/overlays";
import { TableSkeleton, EmptyState, ErrorState, Pagination, ButtonSpinner } from "@/components/ui/feedback";

export default function HodAdvisorsPage() {
  const [advisors, setAdvisors] = useState<AdvisorUser[]>([]);
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(1);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createData, setCreateData] = useState<CreateAdvisorPayload>({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    classroomId: null,
  });
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [assigningAdvisor, setAssigningAdvisor] = useState<AdvisorUser | null>(null);
  const [selectedClassroomId, setSelectedClassroomId] = useState<string>("");
  const [assignSubmitting, setAssignSubmitting] = useState(false);
  const [assignError, setAssignError] = useState<string | null>(null);

  const [editingAdvisor, setEditingAdvisor] = useState<AdvisorUser | null>(null);
  const [editFirstName, setEditFirstName] = useState("");
  const [editLastName, setEditLastName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [replaceStaffId, setReplaceStaffId] = useState("");
  const [replaceSubmitting, setReplaceSubmitting] = useState(false);

  const [showPromoteModal, setShowPromoteModal] = useState(false);
  const [staffCandidates, setStaffCandidates] = useState<StaffCandidate[]>([]);
  const [candidatesLoading, setCandidatesLoading] = useState(false);
  const [promoteStaffId, setPromoteStaffId] = useState("");
  const [promoteClassroomId, setPromoteClassroomId] = useState("");
  const [promoteSubmitting, setPromoteSubmitting] = useState(false);
  const [promoteError, setPromoteError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [advRes, clsRes] = await Promise.all([
        getHodAdvisors({
          page: currentPage,
          limit: 10,
          search: search.trim() || undefined,
          isActive: statusFilter === "active" ? true : statusFilter === "inactive" ? false : undefined,
        }),
        getHodClassrooms({ page: 1, limit: 100 }),
      ]);
      setAdvisors(advRes.data);
      setMeta(advRes.meta);
      setClassrooms(clsRes.data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to fetch advisors.");
    } finally {
      setLoading(false);
    }
  }, [currentPage, search, statusFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateSubmitting(true);
    setCreateError(null);
    try {
      await createAdvisor({
        firstName: createData.firstName.trim(),
        lastName: createData.lastName.trim(),
        email: createData.email.trim().toLowerCase(),
        password: createData.password,
        classroomId: createData.classroomId || null,
      });
      setShowCreateModal(false);
      setCreateData({ firstName: "", lastName: "", email: "", password: "", classroomId: null });
      fetchData();
    } catch (err) {
      setCreateError(err instanceof ApiError ? err.message : "Failed to create advisor.");
    } finally {
      setCreateSubmitting(false);
    }
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assigningAdvisor) return;
    setAssignSubmitting(true);
    setAssignError(null);
    try {
      await assignAdvisorClassroom(assigningAdvisor.id, selectedClassroomId ? selectedClassroomId : null);
      setAssigningAdvisor(null);
      fetchData();
    } catch (err) {
      setAssignError(err instanceof ApiError ? err.message : "Failed to assign classroom.");
    } finally {
      setAssignSubmitting(false);
    }
  };

  const handleToggleStatus = async (advisor: AdvisorUser) => {
    setNotice(null);
    try {
      await updateAdvisor(advisor.id, { isActive: !advisor.isActive });
      fetchData();
    } catch {
      setNotice(`Could not update status for ${advisor.firstName} ${advisor.lastName}. Please try again.`);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAdvisor) return;
    setEditSubmitting(true);
    setEditError(null);
    try {
      await updateAdvisor(editingAdvisor.id, {
        firstName: editFirstName.trim(),
        lastName: editLastName.trim(),
        email: editEmail.trim().toLowerCase(),
      });
      setEditingAdvisor(null);
      fetchData();
    } catch (err) {
      setEditError(err instanceof ApiError ? err.message : "Failed to update advisor.");
    } finally {
      setEditSubmitting(false);
    }
  };

  const openEditModal = async (advisor: AdvisorUser) => {
    setEditingAdvisor(advisor);
    setEditFirstName(advisor.firstName);
    setEditLastName(advisor.lastName);
    setEditEmail(advisor.email);
    setEditError(null);
    setReplaceStaffId("");
    setCandidatesLoading(true);
    try {
      const list = await getHodStaffCandidates();
      setStaffCandidates(list);
    } catch {
      setStaffCandidates([]);
    } finally {
      setCandidatesLoading(false);
    }
  };

  const handleReplaceWithStaff = async () => {
    if (!editingAdvisor || !replaceStaffId) {
      setEditError("Please select an existing staff member to switch to.");
      return;
    }
    setReplaceSubmitting(true);
    setEditError(null);
    try {
      await promoteStaffToAdvisor({
        staffId: replaceStaffId,
        replaceAdvisorId: editingAdvisor.id,
      });
      setEditingAdvisor(null);
      fetchData();
    } catch (err) {
      setEditError(
        err instanceof ApiError ? err.message : "Failed to switch advisor to selected staff."
      );
    } finally {
      setReplaceSubmitting(false);
    }
  };

  const openPromoteModal = async () => {
    setShowPromoteModal(true);
    setPromoteStaffId("");
    setPromoteClassroomId("");
    setPromoteError(null);
    setCandidatesLoading(true);
    try {
      const list = await getHodStaffCandidates();
      setStaffCandidates(list);
    } catch (err) {
      setPromoteError(
        err instanceof ApiError ? err.message : "Failed to load department staff."
      );
      setStaffCandidates([]);
    } finally {
      setCandidatesLoading(false);
    }
  };

  const handlePromoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoteStaffId) {
      setPromoteError("Please select a staff member to promote.");
      return;
    }
    setPromoteSubmitting(true);
    setPromoteError(null);
    try {
      await promoteStaffToAdvisor({
        staffId: promoteStaffId,
        classroomId: promoteClassroomId || null,
      });
      setShowPromoteModal(false);
      fetchData();
    } catch (err) {
      setPromoteError(
        err instanceof ApiError ? err.message : "Failed to promote staff member."
      );
    } finally {
      setPromoteSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        breadcrumb="HOD / Advisors"
        title="Advisors"
        description="Create department advisors and assign them to supervise classrooms."
        actions={
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button variant="secondary" onClick={openPromoteModal}>
              <UserPlus style={{ width: 14, height: 14 }} />
              Promote Staff
            </Button>
            <Button
              onClick={() => {
                setCreateError(null);
                setShowCreateModal(true);
              }}
            >
              <Plus style={{ width: 14, height: 14 }} />
              New Advisor
            </Button>
          </div>
        }
      />

      <div className="nd-filter-bar" role="search">
        <div className="nd-search-wrap">
          <Search className="nd-search-icon" style={{ width: 16, height: 16 }} />
          <input
            type="text"
            placeholder="Search by advisor name or email…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="nd-input nd-search-input"
            aria-label="Search advisors"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="nd-select"
          style={{ width: "auto", minWidth: 150 }}
          aria-label="Filter by status"
        >
          <option value="">All Statuses</option>
          <option value="active">Active Only</option>
          <option value="inactive">Inactive Only</option>
        </select>
        <Button variant="secondary" onClick={fetchData} aria-label="Refresh list">
          <RefreshCw style={{ width: 14, height: 14 }} />
        </Button>
      </div>

      {notice && (
        <div className="nd-alert nd-alert-error" role="alert">
          <span>{notice}</span>
        </div>
      )}

      {error && !loading && (
        <div className="nd-card" style={{ marginBottom: 16 }}>
          <ErrorState message={error} onRetry={fetchData} />
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={6} cols={4} />
      ) : advisors.length === 0 ? (
        <div className="nd-table-card">
          <EmptyState
            title="No advisors found"
            description="Create an advisor account to start assigning faculty guides to department classrooms."
            action={
              <Button onClick={() => setShowCreateModal(true)}>
                <Plus style={{ width: 14, height: 14 }} />
                Create Advisor
              </Button>
            }
          />
        </div>
      ) : (
        <div className="nd-table-card">
          <div className="nd-table-scroll">
            <table className="nd-table">
              <thead>
                <tr>
                  <th>Advisor</th>
                  <th>Email</th>
                  <th>Assigned Classroom</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {advisors.map((a) => {
                  const assignedClass = a.advisorProfile?.classroom;
                  return (
                    <tr key={a.id}>
                      <td>
                        <div className="nd-user-cell">
                          <div className="nd-avatar" aria-hidden="true">
                            {a.firstName[0]}
                            {a.lastName[0]}
                          </div>
                          <div>
                            <span className="nd-cell-primary">
                              {a.firstName} {a.lastName}
                            </span>
                            {a.staffProfile && (
                              <div style={{ marginTop: 3 }}>
                                <span
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    padding: "1px 7px",
                                    borderRadius: 999,
                                    fontSize: 10,
                                    fontWeight: 600,
                                    background: "rgba(56, 189, 248, 0.14)",
                                    border: "1px solid rgba(56, 189, 248, 0.28)",
                                    color: "#7dd3fc",
                                  }}
                                >
                                  Teaching · {a.staffProfile.employeeCode}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="nd-cell-secondary" style={{ fontFamily: "monospace", fontSize: 12.5 }}>{a.email}</td>
                      <td>
                        {assignedClass ? (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 600, color: "#7dd3fc" }}>
                            <GraduationCap style={{ width: 14, height: 14 }} />
                            {assignedClass.name} (Sem {assignedClass.semester}-{assignedClass.section})
                          </span>
                        ) : (
                          <Badge tone="warning">Unassigned</Badge>
                        )}
                      </td>
                      <td>
                        <button
                          onClick={() => handleToggleStatus(a)}
                          className={`nd-badge ${a.isActive ? "nd-badge-success" : "nd-badge-danger"}`}
                          title={a.isActive ? "Deactivate advisor" : "Activate advisor"}
                          style={{ cursor: "pointer" }}
                        >
                          <span className="nd-badge-dot" aria-hidden="true" />
                          {a.isActive ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <div style={{ display: "inline-flex", gap: 6 }}>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setAssigningAdvisor(a);
                              setSelectedClassroomId(a.advisorProfile?.classroomId || "");
                              setAssignError(null);
                            }}
                          >
                            Map Class
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => openEditModal(a)}
                          >
                            Edit
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            total={meta.total}
            unit="advisors"
            onChange={(p) => setCurrentPage(p)}
          />
        </div>
      )}

      {showCreateModal && (
        <Modal
          title="Create advisor"
          description="Add a faculty advisor to your department, optionally mapped to a classroom."
          onClose={() => setShowCreateModal(false)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
                Cancel
              </Button>
              <Button type="submit" form="create-advisor-form" disabled={createSubmitting}>
                {createSubmitting && <ButtonSpinner />}
                {createSubmitting ? "Creating…" : "Create Advisor"}
              </Button>
            </>
          }
        >
          {createError && (
            <div className="nd-alert nd-alert-error" role="alert">
              <span>{createError}</span>
            </div>
          )}
          <form id="create-advisor-form" onSubmit={handleCreateSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="nd-form-grid">
              <Input
                label="First name"
                placeholder="Alan"
                required
                value={createData.firstName}
                onChange={(e) => setCreateData({ ...createData, firstName: e.target.value })}
                autoComplete="given-name"
              />
              <Input
                label="Last name"
                placeholder="Turing"
                required
                value={createData.lastName}
                onChange={(e) => setCreateData({ ...createData, lastName: e.target.value })}
                autoComplete="family-name"
              />
            </div>
            <Input
              label="Email"
              type="email"
              placeholder="advisor@institution.edu"
              required
              value={createData.email}
              onChange={(e) => setCreateData({ ...createData, email: e.target.value })}
              autoComplete="email"
            />
            <Input
              label="Initial password"
              type="password"
              placeholder="Min 8 characters, uppercase and number"
              required
              minLength={8}
              value={createData.password}
              onChange={(e) => setCreateData({ ...createData, password: e.target.value })}
              autoComplete="new-password"
              hint="Must contain an uppercase letter, a lowercase letter, and a number."
            />
            <Select
              label="Assign classroom (optional)"
              value={createData.classroomId || ""}
              onChange={(e) => setCreateData({ ...createData, classroomId: e.target.value ? e.target.value : null })}
            >
              <option value="">Do not assign yet</option>
              {classrooms.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name} (Batch {cls.batch}, Sem {cls.semester}-{cls.section})
                </option>
              ))}
            </Select>
          </form>
        </Modal>
      )}

      {assigningAdvisor && (
        <Modal
          title="Map classroom"
          description={`Assign a classroom to ${assigningAdvisor.firstName} ${assigningAdvisor.lastName}.`}
          onClose={() => setAssigningAdvisor(null)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setAssigningAdvisor(null)}>
                Cancel
              </Button>
              <Button type="submit" form="assign-classroom-form" disabled={assignSubmitting}>
                {assignSubmitting && <ButtonSpinner />}
                {assignSubmitting ? "Saving…" : "Save Assignment"}
              </Button>
            </>
          }
        >
          {assignError && (
            <div className="nd-alert nd-alert-error" role="alert">
              <span>{assignError}</span>
            </div>
          )}
          <form id="assign-classroom-form" onSubmit={handleAssignSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Select
              label="Department classroom"
              value={selectedClassroomId}
              onChange={(e) => setSelectedClassroomId(e.target.value)}
            >
              <option value="">Unassigned — no classroom</option>
              {classrooms.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name} (Batch {cls.batch}, Sem {cls.semester}-{cls.section})
                  {cls.advisor ? ` — ${cls.advisor.user.firstName}` : " — vacant"}
                </option>
              ))}
            </Select>
            <p className="nd-hint">Assigning to an occupied classroom will safely reassign the role.</p>
          </form>
        </Modal>
      )}

      {editingAdvisor && (
        <Modal
          title="Edit advisor"
          description="Update the advisor's name."
          onClose={() => setEditingAdvisor(null)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setEditingAdvisor(null)}>
                Cancel
              </Button>
              <Button type="submit" form="edit-advisor-form" disabled={editSubmitting}>
                {editSubmitting && <ButtonSpinner />}
                {editSubmitting ? "Saving…" : "Save Changes"}
              </Button>
            </>
          }
        >
          {editError && (
            <div className="nd-alert nd-alert-error" role="alert">
              <span>{editError}</span>
            </div>
          )}
          <form id="edit-advisor-form" onSubmit={handleEditSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="nd-form-grid">
              <Input
                label="First name"
                required
                value={editFirstName}
                onChange={(e) => setEditFirstName(e.target.value)}
                autoComplete="given-name"
              />
              <Input
                label="Last name"
                required
                value={editLastName}
                onChange={(e) => setEditLastName(e.target.value)}
                autoComplete="family-name"
              />
            </div>
            <Input
              label="Email"
              type="email"
              required
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
              autoComplete="email"
            />
          </form>

          <div
            style={{
              marginTop: 18,
              paddingTop: 16,
              borderTop: "1px solid rgba(255, 255, 255, 0.1)",
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#fff" }}>
                Change Advisor to Existing Staff
              </div>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.58)", margin: "3px 0 0" }}>
                {editingAdvisor.advisorProfile?.classroom
                  ? `Promote a staff member to take over ${editingAdvisor.advisorProfile.classroom.name} (Sem ${editingAdvisor.advisorProfile.classroom.semester}-${editingAdvisor.advisorProfile.classroom.section}). Their teaching subjects stay intact.`
                  : "Promote an existing department staff member to Advisor. Their teaching subjects stay intact."}
              </p>
            </div>
            {candidatesLoading ? (
              <span style={{ fontSize: 12, color: "rgba(255,255,255,0.55)" }}>
                Loading department staff…
              </span>
            ) : staffCandidates.length === 0 ? (
              <span style={{ fontSize: 12, color: "rgba(255,255,255,0.55)" }}>
                No active staff members available to switch to.
              </span>
            ) : (
              <div style={{ display: "flex", gap: 8, alignItems: "flex-end", flexWrap: "wrap" }}>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <Select
                    label="Select Existing Staff"
                    value={replaceStaffId}
                    onChange={(e) => setReplaceStaffId(e.target.value)}
                  >
                    <option value="">Choose staff member…</option>
                    {staffCandidates.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.user.firstName} {s.user.lastName} ({s.employeeCode} · {s.designation})
                      </option>
                    ))}
                  </Select>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleReplaceWithStaff}
                  disabled={!replaceStaffId || replaceSubmitting || editSubmitting}
                >
                  {replaceSubmitting && <ButtonSpinner />}
                  {replaceSubmitting ? "Switching…" : "Switch Advisor"}
                </Button>
              </div>
            )}
          </div>
        </Modal>
      )}

      {showPromoteModal && (
        <Modal
          title="Promote Existing Staff to Advisor"
          description="Turn an existing department staff member into an Advisor without creating a second login."
          onClose={() => setShowPromoteModal(false)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setShowPromoteModal(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                form="promote-staff-form"
                disabled={promoteSubmitting || candidatesLoading || staffCandidates.length === 0}
              >
                {promoteSubmitting && <ButtonSpinner />}
                Promote to Advisor
              </Button>
            </>
          }
        >
          {promoteError && (
            <div className="nd-alert nd-alert-error" role="alert" style={{ marginBottom: 14 }}>
              <span>{promoteError}</span>
            </div>
          )}

          <div
            style={{
              padding: "11px 13px",
              borderRadius: 14,
              background: "rgba(56, 189, 248, 0.1)",
              border: "1px solid rgba(56, 189, 248, 0.24)",
              fontSize: 12.5,
              color: "rgba(255,255,255,0.84)",
              marginBottom: 14,
            }}
          >
            Their existing Staff profile and subject assignments stay intact. After promotion, they
            get both <strong>Advisor</strong> and <strong>Teaching</strong> sections in a single
            login on their next sign-in.
          </div>

          {candidatesLoading ? (
            <p style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", margin: 0 }}>
              Loading active staff in your department…
            </p>
          ) : staffCandidates.length === 0 ? (
            <p style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", margin: 0 }}>
              No eligible staff members found in your department (all active staff are already
              Advisors or none exist yet).
            </p>
          ) : (
            <form
              id="promote-staff-form"
              onSubmit={handlePromoteSubmit}
              style={{ display: "flex", flexDirection: "column", gap: 14 }}
            >
              <Select
                label="Select Staff Member"
                required
                value={promoteStaffId}
                onChange={(e) => setPromoteStaffId(e.target.value)}
              >
                <option value="">Choose a staff member…</option>
                {staffCandidates.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.user.firstName} {s.user.lastName} ({s.employeeCode} · {s.designation} ·{" "}
                    {s._count.subjectStaff} subj)
                  </option>
                ))}
              </Select>

              <Select
                label="Assign Classroom (Optional)"
                value={promoteClassroomId}
                onChange={(e) => setPromoteClassroomId(e.target.value)}
              >
                <option value="">Assign later</option>
                {classrooms.map((c) => {
                  const taken = Boolean(c.advisor);
                  return (
                    <option key={c.id} value={c.id} disabled={taken}>
                      {c.name} (Sem {c.semester}-{c.section})
                      {taken
                        ? ` — Assigned to ${c.advisor?.user.firstName ?? "another advisor"}`
                        : ""}
                    </option>
                  );
                })}
              </Select>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
}
