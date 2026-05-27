import api from "./axios";

export type AdminReportStatus = "pending" | "reviewing" | "resolved" | "rejected";

export type AdminReport = {
  id: number;
  reporter_id: number;
  reporter_name: string;
  reporter_email: string;
  reportable_type: string;
  reportable_id: number;
  reason: string;
  details?: string | null;
  status: AdminReportStatus;
  reviewed_by?: number | null;
  reviewed_by_name?: string | null;
  reviewed_at?: string | null;
  admin_note?: string | null;
  created_at: string;
  updated_at: string;
  reported_content?: Record<string, any> | null;
};

export type AdminReportsStats = {
  pending: number;
  reviewing: number;
  resolved: number;
  rejected: number;
  total: number;
};

export type AdminReportsResponse = {
  stats: AdminReportsStats;
  reports: AdminReport[];
};

export type ReportActionPayload = {
  admin_note?: string | null;
};

export type ReportUserModerationPayload = {
  duration_days?: number;
  reason?: string | null;
  admin_note?: string | null;
};

export async function getAdminReports(params?: {
  status?: string;
  type?: string;
}): Promise<AdminReportsResponse> {
  const response = await api.get<AdminReportsResponse>("/admin/reports", {
    params,
  });

  return response.data;
}

export async function resolveAdminReport(
  reportId: number,
  payload: ReportActionPayload
): Promise<{ message: string; report_id: number }> {
  const response = await api.patch(`/admin/reports/${reportId}/resolve`, payload);
  return response.data;
}

export async function rejectAdminReport(
  reportId: number,
  payload: ReportActionPayload
): Promise<{ message: string; report_id: number }> {
  const response = await api.patch(`/admin/reports/${reportId}/reject`, payload);
  return response.data;
}

export async function removeReportedContent(
  reportId: number,
  payload: ReportActionPayload
): Promise<{ message: string; report_id: number }> {
  const response = await api.patch(
    `/admin/reports/${reportId}/remove-content`,
    payload
  );
  return response.data;
}

export async function muteReportedUser(
  reportId: number,
  payload: ReportUserModerationPayload
): Promise<any> {
  const response = await api.patch(`/admin/reports/${reportId}/mute-user`, payload);
  return response.data;
}

export async function suspendReportedUser(
  reportId: number,
  payload: ReportUserModerationPayload
): Promise<any> {
  const response = await api.patch(
    `/admin/reports/${reportId}/suspend-user`,
    payload
  );
  return response.data;
}

export async function banReportedUser(
  reportId: number,
  payload: ReportUserModerationPayload
): Promise<any> {
  const response = await api.patch(`/admin/reports/${reportId}/ban-user`, payload);
  return response.data;
}