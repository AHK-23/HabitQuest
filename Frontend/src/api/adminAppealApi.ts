import api from "./axios";

export type AppealStatus = "pending" | "accepted" | "rejected";

export type AdminBanAppeal = {
  id: number;
  user_id: number;
  user_name: string;
  email: string;
  appeal_reason: string;
  status: AppealStatus;
  reviewed_by?: number | null;
  reviewed_by_name?: string | null;
  reviewed_at?: string | null;
  admin_note?: string | null;
  created_at?: string;
  updated_at?: string;
  user_status: string;
  suspended_until?: string | null;
  banned_at?: string | null;
  moderation_reason?: string | null;
};

export type AdminAppealStats = {
  pending: number;
  accepted: number;
  rejected: number;
  total: number;
};

export type AdminAppealResponse = {
  stats: AdminAppealStats;
  appeals: AdminBanAppeal[];
};

export async function getAdminAppeals(
  status?: AppealStatus | "all"
): Promise<AdminAppealResponse> {
  const response = await api.get<AdminAppealResponse>("/admin/appeals", {
    params: status && status !== "all" ? { status } : {},
  });

  return response.data;
}

export async function acceptAdminAppeal(
  appealId: number,
  admin_note?: string
): Promise<{ message: string; appeal_id: number; user_id: number }> {
  const response = await api.post(`/admin/appeals/${appealId}/accept`, {
    admin_note,
  });

  return response.data;
}

export async function rejectAdminAppeal(
  appealId: number,
  admin_note?: string
): Promise<{ message: string; appeal_id: number; user_id: number }> {
  const response = await api.post(`/admin/appeals/${appealId}/reject`, {
    admin_note,
  });

  return response.data;
}