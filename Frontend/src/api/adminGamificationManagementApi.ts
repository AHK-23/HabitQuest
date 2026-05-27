import api from "./axios";

export type BadgeType =
  | "login_streak"
  | "habit_completion"
  | "level_milestone"
  | "challenge_completion";

export type MilestoneType = "level";

export type GamificationRewardType =
  | "coins"
  | "gems"
  | "xp_booster"
  | "streak_restore"
  | "coupon";

export type AdminBadgeRewardItem = {
  id: number;
  badge_id: number;
  reward_type: GamificationRewardType;
  reward_name?: string | null;
  reward_value?: number | null;
  quantity: number;
  booster_multiplier?: number | string | null;
  booster_duration_days?: number | null;
  coupon_name?: string | null;
  coupon_description?: string | null;
  coupon_image_url?: string | null;
  description?: string | null;
  created_at?: string;
  updated_at?: string;
};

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
  is_backward_claimable?: number | boolean;
  display_order: number;
  created_by?: number | null;
  updated_by?: number | null;
  created_at?: string;
  updated_at?: string;
  rewards?: AdminBadgeRewardItem[];
};

export type AdminMilestoneRewardItem = {
  id: number;
  reward_milestone_id: number;
  reward_type: GamificationRewardType;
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

export type GamificationRewardPayload = {
  reward_type: GamificationRewardType | "";
  amount?: number | null;

  booster_multiplier?: number | null;
  booster_duration_days?: number | null;

  coupon_name?: string | null;
  coupon_description?: string | null;
  coupon_image_url?: string | null;
};

export type CreateAdminBadgeRequest = {
  name: string;
  description?: string | null;
  icon_url?: string | null;
  badge_type: BadgeType;
  required_amount: number;
  is_active?: boolean;
  is_backward_claimable?: boolean;
  reward?: GamificationRewardPayload | null;
};

export type CreateAdminMilestoneRequest = {
  level_required: number;
  is_backward_claimable?: boolean;
  is_active?: boolean;
  rewards: GamificationRewardPayload[];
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