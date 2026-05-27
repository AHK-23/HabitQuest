import api from "./axios";
import type { AuthUser } from "@/types";

export type LoginRequest = {
  email: string;
  password: string;
};

export type RegisterRequest = {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
};

export type AuthResponse = {
  token: string;
  token_type: string;
  user: AuthUser;
};

export type BlockedLoginResponse = {
  message: string;
  blocked: true;
  block_type: "banned" | "suspended";
  user: {
    id: number;
    name: string;
    email: string;
    status: "banned" | "suspended";
    suspended_until?: string | null;
    banned_at?: string | null;
    moderation_reason?: string | null;
  };
  appeal: {
    status: "pending" | "accepted" | "rejected" | null;
    can_submit: boolean;
    message: string;
    appeal_id?: number | null;
  };
};

export type BanAppealRequest = {
  email: string;
  appeal_reason: string;
};

export type BanAppealResponse = {
  message: string;
  appeal_id: number;
  status: "pending";
};

export async function loginUser(data: LoginRequest): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>("/login", data);
  return response.data;
}

export async function registerUser(
  data: RegisterRequest
): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>("/register", data);
  return response.data;
}

export async function submitBanAppeal(
  data: BanAppealRequest
): Promise<BanAppealResponse> {
  const response = await api.post<BanAppealResponse>("/ban-appeals", data);
  return response.data;
}

export function getBlockedLoginResponse(error: any): BlockedLoginResponse | null {
  const status = error?.response?.status;
  const data = error?.response?.data;

  if (status === 423 && data?.blocked === true) {
    return data as BlockedLoginResponse;
  }

  return null;
}
export type ModeratorApplicationRequest = {
  reason: string;
  experience?: string | null;
};

export type ModeratorApplicationResponse = {
  message: string;
  application_id?: number;
};

export async function getMe(): Promise<AuthUser> {
  const response = await api.get<AuthUser>("/me");
  return response.data;
}
export async function uploadProfileAvatar(
  avatar: File
): Promise<{ message: string; user: AuthUser }> {
  const formData = new FormData();
  formData.append("avatar", avatar);

  const response = await api.post<{ message: string; user: AuthUser }>(
    "/profile/avatar",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
}
export type ModeratorApplicationStatus = {
  can_apply: boolean;
  status:
    | "not_applied"
    | "pending"
    | "approved"
    | "rejected_waiting"
    | "rejected_can_reapply";
  message: string;
  days_left: number;
  reapply_at?: string | null;
  is_moderator: boolean;
  latest_application?: {
    id: number;
    reason: string;
    status: "pending" | "approved" | "rejected";
    reviewed_by_user_id?: number | null;
    reviewed_at?: string | null;
    admin_note?: string | null;
    created_at: string;
    updated_at: string;
  } | null;
};

export type SubmitModeratorApplicationPayload = {
  reason: string;
};

export type SubmitModeratorApplicationResponse = {
  message: string;
  application_id: number;
};

export async function getModeratorApplicationStatus(): Promise<ModeratorApplicationStatus> {
  const response = await api.get<ModeratorApplicationStatus>(
    "/moderator-application/status"
  );

  return response.data;
}

export async function submitModeratorApplication(
  data: SubmitModeratorApplicationPayload
): Promise<SubmitModeratorApplicationResponse> {
  const response = await api.post<SubmitModeratorApplicationResponse>(
    "/moderator-application",
    data
  );

  return response.data;
}
export type ForgotPasswordDemoResponse = {
  status: "sent" | "banned" | "suspended";
  message: string;
  days_left?: number;
  suspended_until?: string | null;
  can_submit_appeal?: boolean;
};

export async function forgotPasswordDemo(
  email: string
): Promise<ForgotPasswordDemoResponse> {
  const response = await api.post<ForgotPasswordDemoResponse>(
    "/forgot-password-demo",
    { email }
  );

  return response.data;
}