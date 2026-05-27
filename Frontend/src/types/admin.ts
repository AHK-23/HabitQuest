import type { UserStatus } from "./auth";
import type { InventoryItemType } from "./gamification";

export type AuditActionType =
  | "create"
  | "update"
  | "delete"
  | "ban"
  | "unban"
  | "mute"
  | "unmute"
  | "approve"
  | "reject"
  | "adjust_balance"
  | "adjust_xp";

export type BillboardStatus = "active" | "inactive" | "scheduled" | "expired";

export interface BillboardImage {
  id: number;
  title: string;
  subtitle?: string | null;
  image_url: string;
  link_url?: string | null;
  status: BillboardStatus;
  sort_order?: number;
  display_order?: number;
  starts_at?: string | null;
  ends_at?: string | null;
  created_by?: number | null;
  updated_by?: number | null;
  created_at?: string;
  updated_at?: string;
}

export interface AdminAuditLog {
  id: number;
  admin_user_id: number;
  action_type: AuditActionType;
  target_type: string;
  target_id?: number | null;
  description?: string | null;
  old_values?: Record<string, unknown> | null;
  new_values?: Record<string, unknown> | null;
  created_at?: string;
  admin_user?: {
    id: number;
    name: string;
    email: string;
  };
}

export interface AdminUserSummary {
  id: number;
  name: string;
  email: string;
  status: UserStatus;
  total_xp?: number;
  current_level?: number;
  coins?: number;
  gems?: number;
  roles?: string[];
  created_at?: string;
}

export interface UpdateUserStatusRequest {
  status: UserStatus;
  reason?: string;
}

export interface MuteUserRequest {
  reason: string;
  muted_until?: string | null;
}

export interface AdminAdjustUserStatsRequest {
  total_xp?: number;
  coins?: number;
  gems?: number;
  reason: string;
}

export interface CreateBillboardImageRequest {
  title: string;
  subtitle?: string | null;
  image_url: string;
  link_url?: string | null;
  status: BillboardStatus;
  sort_order?: number;
  display_order?: number;
  starts_at?: string | null;
  ends_at?: string | null;
}
export interface UpdateBillboardImageRequest {
  title?: string;
  subtitle?: string | null;
  image_url?: string;
  link_url?: string | null;
  status?: BillboardStatus;
  sort_order?: number;
  display_order?: number;
  starts_at?: string | null;
  ends_at?: string | null;
}

export interface CreateInventoryItemRequest {
  name: string;
  description?: string;
  item_type: InventoryItemType;
  image_url?: string;
  price_coins?: number;
  price_gems?: number;
  effect_value?: number | null;
  is_active: boolean;
}
export interface CreateBadgeRequest {
  name: string;
  description?: string;
  icon?: string;
  requirement_type?: string;
  requirement_value?: number | null;
  is_active: boolean;
}

export interface CreateLevelRewardRequest {
  level: number;
  reward_name: string;
  description?: string;
  coins_reward?: number;
  gems_reward?: number;
  inventory_item_id?: number | null;
  is_active: boolean;
}
export interface UpdateBadgeRequest {
  name?: string;
  description?: string;
  icon?: string;
  requirement_type?: string;
  requirement_value?: number | null;
  is_active?: boolean;
}

export interface UpdateLevelRewardRequest {
  level?: number;
  reward_name?: string;
  description?: string;
  coins_reward?: number;
  gems_reward?: number;
  inventory_item_id?: number | null;
  is_active?: boolean;
}

export interface UpdateInventoryItemRequest {
  name?: string;
  description?: string;
  item_type?: InventoryItemType;
  image_url?: string;
  price_coins?: number;
  price_gems?: number;
  effect_value?: number | null;
  is_active?: boolean;
}