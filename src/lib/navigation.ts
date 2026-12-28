import {
  LayoutDashboard,
  GraduationCap,
  Briefcase,
  BookOpen,
  Wallet,
  ClipboardCheck,
  BadgeCheck,
  Building2,
  Users,
  UserCheck,
  FileText,
  School,
} from "lucide-react";
import type { NavItem } from "@/components/layout/AppShell";

export const TEACHING_NAV: NavItem[] = [
  { href: "/staff/classes", label: "My Classes", icon: School },
  { href: "/staff/subjects", label: "Assigned Subjects", icon: BookOpen },
  { href: "/staff/approvals", label: "Student Approvals", icon: ClipboardCheck },
];

export const STAFF_NAV: NavItem[] = [
  { href: "/staff", label: "Dashboard", icon: LayoutDashboard, exact: true },
  ...TEACHING_NAV,
];

export const ADVISOR_NAV: NavItem[] = [
  { href: "/advisor", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/advisor/students", label: "Students", icon: GraduationCap },
  { href: "/advisor/staff", label: "Staff Assignment", icon: Briefcase },
  { href: "/advisor/subjects", label: "Subjects", icon: BookOpen },
  { href: "/advisor/fees", label: "Fees", icon: Wallet },
  { href: "/advisor/approvals", label: "Approvals", icon: ClipboardCheck },
  { href: "/advisor/final-verification", label: "Final Verification", icon: BadgeCheck },
];

export const HOD_NAV: NavItem[] = [
  { href: "/hod", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/hod/department", label: "Department", icon: Building2 },
  { href: "/hod/classrooms", label: "Classrooms", icon: GraduationCap },
  { href: "/hod/advisors", label: "Advisors", icon: Users },
  { href: "/hod/students", label: "Students", icon: UserCheck },
  { href: "/hod/approvals", label: "Approvals", icon: ClipboardCheck },
  { href: "/hod/fees", label: "Fees", icon: Wallet },
  { href: "/hod/audit-logs", label: "Audit Logs", icon: FileText },
];
