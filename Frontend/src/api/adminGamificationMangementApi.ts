import api from "./axios";

export type BadgeType =
  | "login_streak"
  | "habit_completion"
  | "level_milestone"
  | "challenge_completion"
  | "community_activity"
  | "special_event";

export type MilestoneType =
  | "level"
  | "login_streak"
  | "habit_completion"
  | "badge_earned"
  | "challenge_completion"
  | "special_event";

export type MilestoneRewardType =
  | "coins"
  | "gems"
  | "coupon"
  | "xp_booster"
  | "streak_restore"
  | "profile_frame"
  | "badge"
  | "inventory_item";

export type AdminBadge = {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  icon_url?: string | null;
  badge_type: BadgeType;
  condition_key: string;
  condition_value: number;
  is_active: number | boolean;
  display_order: number;
  created_by?: number | null;
  updated_by?: number | null;
  created_at?: string;
  updated_at?: string;
};

export type AdminMilestoneRewardItem = {
  id: number;
  reward_milestone_id: number;
  reward_type: MilestoneRewardType;
  reward_name?: string | null;
  reward_value?: number | null;
  inventory_item_id?: number | null;
  quantity: number;
  booster_multiplier?: number | string | null;
  booster_duration_days?: number | null;
  description?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type AdminMilestone = {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  milestone_type: MilestoneType;
  requirement_value: number;
  is_active: boolean | number;
  is_backward_claimable: boolean | number;
  created_by?: number | null;
  updated_by?: number | null;
  created_at?: string;
  updated_at?: string;
  rewards: AdminMilestoneRewardItem[];
};

export type AdminInventoryRewardItem = {
  id: number;
  name: string;
  item_type: string;
  effect_type: string;
  effect_value?: number | string | null;
  duration_minutes?: number | null;
  image_url?: string | null;
};

export type AdminGamificationManagementResponse = {
  badges: AdminBadge[];
  milestones: AdminMilestone[];
  inventory_reward_items: AdminInventoryRewardItem[];
};

export type CreateAdminBadgeRequest = {
  name: string;
  description?: string | null;
  icon_url?: string | null;
  badge_type: BadgeType;
  condition_key: string;
  condition_value: number;
  display_order?: number;
  is_active?: boolean;

  reward_type?: string | null;
  reward_value?: number | null;
  reward_inventory_item_id?: number | null;
  reward_quantity?: number | null;
};

export type CreateAdminMilestoneRequest = {
  name: string;
  description?: string | null;
  milestone_type: MilestoneType;
  requirement_value: number;
  is_backward_claimable?: boolean;
  is_active?: boolean;
  rewards: Array<{
    reward_type: MilestoneRewardType;
    reward_name?: string | null;
    reward_value?: number | null;
    inventory_item_id?: number | null;
    quantity?: number;
    booster_multiplier?: number | null;
    booster_duration_days?: number | null;
    description?: string | null;
  }>;
};

export async function getAdminGamificationManagement(): Promise<AdminGamificationManagementResponse> {
  const response = await api.get<AdminGamificationManagementResponse>(
    "/admin/gamification-management"
  );

  return response.data;
}

export async function createAdminBadge(
  payload: CreateAdminBadgeRequest
): Promise<{ message: string; badge_id: number }> {
  const response = await api.post(
    "/admin/gamification-management/badges",
    payload
  );

  return response.data;
}

export async function createAdminMilestone(
  payload: CreateAdminMilestoneRequest
): Promise<{ message: string; milestone_id: number }> {
  const response = await api.post(
    "/admin/gamification-management/milestones",
    payload
  );

  return response.data;
}

export async function uploadAdminGamificationImage(
  image: File,
  folder = "badges"
): Promise<{ message: string; image_url: string; path: string }> {
  const formData = new FormData();

  formData.append("image", image);
  formData.append("folder", folder);

  const response = await api.post(
    "/admin/gamification-management/images",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
}