import api from "./axios";

export type AdminDashboardStats = {
  total_users: number;
  active_users: number;
  muted_users: number;
  suspended_users: number;
  banned_users: number;

  normal_users: number;
  moderators: number;
  admins: number;
  super_admins: number;

  pending_reports: number;
  reviewing_reports: number;
  resolved_reports: number;
  rejected_reports: number;

  pending_partner_requests: number;
  approved_partner_requests: number;
  active_partners: number;

  active_billboards: number;
  inactive_billboards: number;
};

export type AdminRecentReport = {
  id: number;
  reportable_type: string;
  reportable_id: number;
  reason: string;
  status: string;
  created_at: string;
  reporter_name: string;
  reporter_email: string;
};

export type AdminRecentPartnerRequest = {
  id: number;
  company_name: string;
  contact_name: string;
  email: string;
  partner_type: string;
  status: string;
  created_at: string;
};

export type AdminRecentBillboard = {
  id: number;
  title: string;
  subtitle?: string | null;
  status: string;
  display_order: number;
  starts_at?: string | null;
  ends_at?: string | null;
  created_at: string;
};

export type AdminAuditLog = {
  id: number;
  actor_id: number;
  actor_name?: string | null;
  actor_email?: string | null;
  actor_role: "super_admin" | "admin" | "moderator";
  action: string;
  target_type?: string | null;
  target_id?: number | null;
  description?: string | null;
  created_at: string;
};

export type AdminDashboardResponse = {
  stats: AdminDashboardStats;
  recent_reports: AdminRecentReport[];
  recent_partner_requests: AdminRecentPartnerRequest[];
  recent_billboards: AdminRecentBillboard[];
  audit_logs: AdminAuditLog[];
  can_view_audit_logs: boolean;
};

export async function getAdminDashboard(): Promise<AdminDashboardResponse> {
  const response = await api.get<AdminDashboardResponse>("/admin/dashboard");
  return response.data;
}