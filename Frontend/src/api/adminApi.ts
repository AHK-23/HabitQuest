import api from "./axios";
import type {
  AdminAdjustUserStatsRequest,
  AdminAuditLog,
  AdminUserSummary,
  BillboardImage,
  CreateBadgeRequest,
  CreateBillboardImageRequest,
  CreateInventoryItemRequest,
  CreateLevelRewardRequest,
  MuteUserRequest,
  UpdateBillboardImageRequest,
  UpdateUserStatusRequest,
  UpdateBadgeRequest,
UpdateInventoryItemRequest,
UpdateLevelRewardRequest,
} from "@/types/admin";
import type {
  ModeratorApplication,
  ReviewModeratorApplicationRequest,
} from "@/types/auth";
import type { PartnershipRequest } from "@/types/partner";
import type { Report } from "@/types/community";

export async function resolveAdminReport(
  reportId: number,
  data: { admin_note?: string }
): Promise<Report> {
  const response = await api.patch<Report>(
    `/admin/reports/${reportId}/resolve`,
    data
  );

  return response.data;
}

export async function rejectAdminReport(
  reportId: number,
  data: { admin_note?: string }
): Promise<Report> {
  const response = await api.patch<Report>(
    `/admin/reports/${reportId}/reject`,
    data
  );

  return response.data;
}

export async function removeReportedContent(
  reportId: number,
  data: { admin_note?: string }
): Promise<Report> {
  const response = await api.patch<Report>(
    `/admin/reports/${reportId}/remove-content`,
    data
  );

  return response.data;
}

export async function muteReportedUser(
  reportId: number,
  data: { reason?: string; admin_note?: string; muted_until?: string | null }
): Promise<Report> {
  const response = await api.patch<Report>(
    `/admin/reports/${reportId}/mute-user`,
    data
  );

  return response.data;
}

export async function suspendReportedUser(
  reportId: number,
  data: { reason?: string; admin_note?: string }
): Promise<Report> {
  const response = await api.patch<Report>(
    `/admin/reports/${reportId}/suspend-user`,
    data
  );

  return response.data;
}

export async function banReportedUser(
  reportId: number,
  data: { reason?: string; admin_note?: string }
): Promise<Report> {
  const response = await api.patch<Report>(
    `/admin/reports/${reportId}/ban-user`,
    data
  );

  return response.data;
}
export async function getAdminUsers(): Promise<AdminUserSummary[]> {
  const response = await api.get<AdminUserSummary[]>("/admin/users");
  return response.data;
}

export async function updateUserStatus(
  userId: number,
  data: UpdateUserStatusRequest
): Promise<AdminUserSummary> {
  const response = await api.patch<AdminUserSummary>(
    `/admin/users/${userId}/status`,
    data
  );

  return response.data;
}

export async function muteUser(
  userId: number,
  data: MuteUserRequest
): Promise<AdminUserSummary> {
  const response = await api.post<AdminUserSummary>(
    `/admin/users/${userId}/mute`,
    data
  );

  return response.data;
}

export async function unmuteUser(userId: number): Promise<AdminUserSummary> {
  const response = await api.post<AdminUserSummary>(
    `/admin/users/${userId}/unmute`
  );

  return response.data;
}

export async function adjustUserStats(
  userId: number,
  data: AdminAdjustUserStatsRequest
): Promise<AdminUserSummary> {
  const response = await api.patch<AdminUserSummary>(
    `/admin/users/${userId}/stats`,
    data
  );

  return response.data;
}

export async function getAdminReports(): Promise<Report[]> {
  const response = await api.get<Report[]>("/admin/reports");
  return response.data;
}

export async function getPartnershipRequests(): Promise<PartnershipRequest[]> {
  const response = await api.get<PartnershipRequest[]>(
    "/admin/partnership-requests"
  );

  return response.data;
}

export async function getBillboardImages(): Promise<BillboardImage[]> {
  const response = await api.get<BillboardImage[]>("/admin/billboard-images");
  return response.data;
}

export async function createBillboardImage(
  data: CreateBillboardImageRequest
): Promise<BillboardImage> {
  const response = await api.post<BillboardImage>(
    "/admin/billboard-images",
    data
  );

  return response.data;
}

export async function updateBillboardImage(
  billboardId: number,
  data: UpdateBillboardImageRequest
): Promise<BillboardImage> {
  const response = await api.patch<BillboardImage>(
    `/admin/billboard-images/${billboardId}`,
    data
  );

  return response.data;
}

export async function deleteBillboardImage(
  billboardId: number
): Promise<{ message: string }> {
  const response = await api.delete<{ message: string }>(
    `/admin/billboard-images/${billboardId}`
  );

  return response.data;
}

export async function getAdminAuditLogs(): Promise<AdminAuditLog[]> {
  const response = await api.get<AdminAuditLog[]>("/admin/audit-logs");
  return response.data;
}

export async function getModeratorApplications(): Promise<
  ModeratorApplication[]
> {
  const response = await api.get<ModeratorApplication[]>(
    "/admin/moderator-applications"
  );

  return response.data;
}

export async function approveModeratorApplication(
  applicationId: number,
  data: ReviewModeratorApplicationRequest
): Promise<ModeratorApplication> {
  const response = await api.patch<ModeratorApplication>(
    `/admin/moderator-applications/${applicationId}/approve`,
    data
  );

  return response.data;
}

export async function rejectModeratorApplication(
  applicationId: number,
  data: ReviewModeratorApplicationRequest
): Promise<ModeratorApplication> {
  const response = await api.patch<ModeratorApplication>(
    `/admin/moderator-applications/${applicationId}/reject`,
    data
  );

  return response.data;
}
export type AdminModeratorApplication = {
  id: number;
  user_id: number;
  user_name: string;
  user_email: string;
  user_role: string;
  user_status: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  reviewed_by_user_id?: number | null;
  reviewed_at?: string | null;
  admin_note?: string | null;
  created_at: string;
  updated_at: string;
};

export type AdminModeratorUser = {
  id: number;
  name: string;
  email: string;
  avatar_url?: string | null;
  role: "moderator";
  status: string;
  created_at: string;
  updated_at: string;
};

export type AdminModeratorManagementResponse = {
  stats: {
    pending_applications: number;
    current_moderators: number;
  };
  pending_applications: AdminModeratorApplication[];
  moderators: AdminModeratorUser[];
};

export async function getAdminModeratorManagement(): Promise<AdminModeratorManagementResponse> {
  const response = await api.get<AdminModeratorManagementResponse>(
    "/admin/moderator-management"
  );

  return response.data;
}

export async function approveAdminModeratorApplication(
  applicationId: number,
  data: { admin_note?: string | null }
): Promise<{ message: string; application_id: number; user_id: number }> {
  const response = await api.post<{
    message: string;
    application_id: number;
    user_id: number;
  }>(`/admin/moderator-management/applications/${applicationId}/approve`, data);

  return response.data;
}

export async function rejectAdminModeratorApplication(
  applicationId: number,
  data: { admin_note?: string | null }
): Promise<{ message: string; application_id: number; user_id: number }> {
  const response = await api.post<{
    message: string;
    application_id: number;
    user_id: number;
  }>(`/admin/moderator-management/applications/${applicationId}/reject`, data);

  return response.data;
}

export async function removeAdminModerator(
  userId: number
): Promise<{ message: string; user_id: number }> {
  const response = await api.post<{ message: string; user_id: number }>(
    `/admin/moderator-management/moderators/${userId}/remove`
  );

  return response.data;
}
