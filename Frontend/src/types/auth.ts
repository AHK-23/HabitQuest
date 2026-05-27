export type UserStatus = "active" | "muted" | "banned" | "suspended";

export type RoleName = "user" | "admin" | "super_admin" | "moderator";

export interface Role {
  id: number;
  name: RoleName;
  display_name?: string;
}

export interface Permission {
  id: number;
  name: string;
  display_name?: string;
}

export interface UserProfile {
  user_id?: number;
  total_xp?: number;
  current_level?: number;
  coins?: number;
  gems?: number;
  active_profile_frame_id?: number | null;
  active_profile_frame?: {
    id: number;
    name: string;
    slug?: string | null;
    image_url?: string | null;
    description?: string | null;
  } | null;
}

export type UserRole = "user" | "moderator" | "admin" | "super_admin";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  avatar_url?: string | null;
  status: UserStatus;

  // New direct role column from users table
  role?: UserRole;

  // Supports both old backend format: [{ id, name }]
  // and new backend format: ["admin"]
  roles: Array<Role | UserRole>;

  profile?: UserProfile | null;
  has_level_system?: boolean;

  muted_until?: string | null;
  suspended_until?: string | null;
  banned_at?: string | null;

  created_at?: string;
  updated_at?: string;
  active_profile_frame_id?: number | null;
active_profile_frame?: {
  id: number;
  name: string;
  slug?: string | null;
  image_url?: string | null;
  description?: string | null;
} | null;
}
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  password_confirmation?: string;
}

export interface AuthResponse {
  token: string;
  token_type?: "Bearer";
  user: AuthUser;
}
export interface CreateBanAppealRequest {
  reason: string;
}

export interface BanAppeal {
  id: number;
  user_id: number;
  reason: string;
  status: "pending" | "reviewed" | "approved" | "rejected";
  admin_response?: string | null;
  reviewed_by_user_id?: number | null;
  reviewed_at?: string | null;
  created_at?: string;
  updated_at?: string;
}
export type ModeratorApplicationStatus = "pending" | "approved" | "rejected";

export interface ModeratorApplication {
  id: number;
  user_id: number;
  reason: string;
  status: ModeratorApplicationStatus;
  reviewed_by_user_id?: number | null;
  reviewed_at?: string | null;
  admin_note?: string | null;
  created_at?: string;
  updated_at?: string;
  user?: AuthUser;
  reviewed_by?: AuthUser;
}

export interface CreateModeratorApplicationRequest {
  reason: string;
}

export interface ReviewModeratorApplicationRequest {
  admin_note?: string;
}