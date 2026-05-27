import api from "./axios";

import type {
  AdminCreateBundleRequest,
  AdminCreateStoreItemRequest,
  ClaimMilestoneResponse,
  CreateMilestoneRewardRequest,
  MilestoneReward,
  LevelMapResponse,
  StoreBundle,
  StoreInventoryItem,
} from "@/types/gamification";

import type { AuthUser } from "@/types";
/*
|--------------------------------------------------------------------------
| Local response types for old gamification APIs
|--------------------------------------------------------------------------
*/

export interface CategoryStreak {
  category_id: number;
  category_name: string;
  category_slug: string;
  icon?: string | null;
  current_streak: number;
  longest_streak: number;
  previous_streak: number;
  streak_status: "active" | "broken" | "restored";
  last_completed_date?: string | null;
  broken_at?: string | null;
  restore_expires_at?: string | null;
}

export interface DashboardActiveXpBoosters {
  active_booster_count: number;
  total_multiplier: number;
  boosters: Array<{
    id: number;
    inventory_item_id: number | null;
    name: string;
    multiplier: number;
    starts_at: string;
    expires_at: string;
    days_left: number;
    hours_left: number;
  }>;
}

export interface UserDashboardStats {
  user_id?: number;
  total_xp: number;
  current_level: number;
  rank_title: string;
  current_level_xp: number;
  xp_to_next_level: number;
  coins: number;
  gems: number;
  global_streak?: number;
  login_streak?: number;
  longest_streak?: number;
  completed_today?: number;
  total_today?: number;
  badges_count?: number;
  inventory_count?: number;
  category_streaks?: CategoryStreak[];
  active_xp_boosters?: DashboardActiveXpBoosters;
}

export interface Badge {
  id: number;
  name: string;
  slug?: string;
  description?: string | null;
  icon_url?: string | null;
  badge_type?: string;
  condition_key?: string;
  condition_value?: number;
  is_active?: boolean;
  display_order?: number;
  created_at?: string;
  updated_at?: string;
}

export interface UserBadge {
  id: number;
  user_id: number;
  badge_id: number;
  earned_at?: string;
  badge?: Badge;
}
export type ClaimableBadgeReward = {
  id: number;
  badge_id: number;
  reward_type: "coins" | "gems" | "xp_booster" | "streak_restore" | "coupon";
  reward_name?: string | null;
  reward_value?: number | null;
  quantity?: number;
  booster_multiplier?: number | string | null;
  booster_duration_days?: number | null;
  coupon_name?: string | null;
  coupon_description?: string | null;
  coupon_image_url?: string | null;
  description?: string | null;
};

export type ClaimableBadge = {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  icon_url?: string | null;
  badge_type: string;
  condition_key: string;
  condition_value: number;
  progress: number;
  is_claimable: boolean;
  is_backward_claimable: boolean;
  rewards: ClaimableBadgeReward[];
};

export type ClaimBadgeResponse = {
  message: string;
  user_badge_id: number;
  badge: {
    id: number;
    name: string;
    badge_type: string;
    condition_key: string;
    condition_value: number;
  };
  rewards: ClaimableBadgeReward[];
  profile: {
    coins: number;
    gems: number;
    current_level: number;
  };
};

export interface UserInventory {
  id: number;
  user_id: number;
  inventory_item_id: number;
  quantity: number;
  expires_at?: string | null;
  created_at?: string;
  updated_at?: string;
  item?: InventoryItem;
}

export interface InventoryItem {
  id: number;
  name: string;
  slug: string;
  item_type: string;
  effect_type: string;
  effect_value?: number | null;
  duration_minutes?: number | null;
  image_url?: string | null;
  description?: string | null;
  is_active?: boolean;
  is_purchasable?: boolean;
  coin_price?: number;
  gem_price?: number;
  stock_quantity?: number | null;
  max_purchase_per_user?: number | null;
  created_at?: string;
  updated_at?: string;
}

export interface UserStreak {
  id: number;
  user_id: number;
  streak_type: "global" | "category" | "habit";
  category_id?: number | null;
  habit_id?: number | null;
  current_streak: number;
  longest_streak: number;
  last_completed_date?: string | null;
  streak_status?: "active" | "broken" | "restored";
  created_at?: string;
  updated_at?: string;
}

export interface LevelReward {
  id: number;
  level_definition_id: number;
  reward_type: string;
  reward_name?: string | null;
  reward_value?: number | null;
  description?: string | null;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface UserRewardClaim {
  id: number;
  user_id: number;
  level_reward_id: number;
  claimed_at?: string;
}

export interface XpTransaction {
  id: number;
  user_id: number;
  amount: number;
  source_type: string;
  source_id?: number | null;
  description?: string | null;
  created_by?: number | null;
  created_at?: string;
}

export interface WalletTransaction {
  id: number;
  user_id: number;
  currency_type: "coins" | "gems";
  amount: number;
  transaction_type: string;
  source_type?: string | null;
  source_id?: number | null;
  description?: string | null;
  created_by?: number | null;
  created_at?: string;
}

export interface InventoryUsageLog {
  id?: number;
  user_id?: number;
  inventory_item_id?: number;
  quantity_used?: number;
  used_for_type?: string | null;
  used_for_id?: number | null;
  description?: string | null;
  used_at?: string;
}

/*
|--------------------------------------------------------------------------
| User Dashboard / Old Gamification APIs
|--------------------------------------------------------------------------
*/

export async function getUserDashboardStats(): Promise<UserDashboardStats> {
  const response = await api.get<UserDashboardStats>("/dashboard/stats");
  return response.data;
}
export async function getLevelMap(): Promise<LevelMapResponse> {
  const response = await api.get<LevelMapResponse>("/level-map");
  return response.data;
}
export async function getUserBadges(): Promise<UserBadge[]> {
  const response = await api.get<UserBadge[]>("/user-badges");
  return response.data;
}
export async function getUserInventory(): Promise<UserInventory[]> {
  const response = await api.get<UserInventory[]>("/user-inventory");
  return response.data;
}

export async function equipProfileFrame(
  inventoryItemId: number
): Promise<{ message: string; user: AuthUser }> {
  const response = await api.post<{ message: string; user: AuthUser }>(
    `/inventory/profile-frames/${inventoryItemId}/equip`
  );

  return response.data;
}

export async function unequipProfileFrame(): Promise<{
  message: string;
  user: AuthUser;
}> {
  const response = await api.delete<{ message: string; user: AuthUser }>(
    "/inventory/profile-frames/unequip"
  );

  return response.data;
}
export async function getUserStreaks(): Promise<UserStreak[]> {
  const response = await api.get<UserStreak[]>("/user-streaks");
  return response.data;
}

export async function getAvailableBadges(): Promise<Badge[]> {
  const response = await api.get<Badge[]>("/badges");
  return response.data;
}

export async function getClaimableBadges(): Promise<ClaimableBadge[]> {
  const response = await api.get<ClaimableBadge[]>("/badges/claimable");
  return response.data;
}

export async function claimBadge(
  badgeId: number
): Promise<ClaimBadgeResponse> {
  const response = await api.post<ClaimBadgeResponse>(
    `/badges/${badgeId}/claim`
  );

  return response.data;
}

export async function getAvailableInventoryItems(): Promise<InventoryItem[]> {
  const response = await api.get<InventoryItem[]>("/inventory-items");
  return response.data;
}

export async function getLevelRewards(): Promise<LevelReward[]> {
  const response = await api.get<LevelReward[]>("/level-rewards");
  return response.data;
}

export async function claimLevelReward(
  levelRewardId: number
): Promise<UserRewardClaim> {
  const response = await api.post<UserRewardClaim>(
    `/level-rewards/${levelRewardId}/claim`
  );

  return response.data;
}

export async function getXpTransactions(): Promise<XpTransaction[]> {
  const response = await api.get<XpTransaction[]>("/xp-transactions");
  return response.data;
}

export async function getWalletTransactions(): Promise<WalletTransaction[]> {
  const response = await api.get<WalletTransaction[]>("/wallet-transactions");
  return response.data;
}

/*
|--------------------------------------------------------------------------
| Old Inventory Use API
|--------------------------------------------------------------------------
| Kept for compatibility with older components.
|--------------------------------------------------------------------------
*/

export async function useUserInventoryItem(
  userInventoryId: number
): Promise<InventoryUsageLog> {
  const response = await api.post<InventoryUsageLog>(
    `/user-inventory/${userInventoryId}/use`
  );

  return response.data;
}
export async function useInventoryItem(
  userInventoryId: number
): Promise<InventoryUsageLog> {
  return useUserInventoryItem(userInventoryId);
}
/*
|--------------------------------------------------------------------------
| New Milestone Reward APIs
|--------------------------------------------------------------------------
*/

export async function getMilestoneRewards(): Promise<MilestoneReward[]> {
  const response = await api.get<MilestoneReward[]>("/milestone-rewards");
  return response.data;
}

export async function claimMilestoneReward(
  milestoneId: number
): Promise<ClaimMilestoneResponse> {
  const response = await api.post<ClaimMilestoneResponse>(
    `/milestone-rewards/${milestoneId}/claim`
  );

  return response.data;
}

/*
|--------------------------------------------------------------------------
| Admin / Super Admin Gamification Management APIs
|--------------------------------------------------------------------------
*/

export async function adminGetGamificationItems(): Promise<
  StoreInventoryItem[]
> {
  const response = await api.get<StoreInventoryItem[]>(
    "/admin/gamification/items"
  );

  return response.data;
}

export async function adminCreateGamificationItem(
  data: AdminCreateStoreItemRequest
): Promise<{ message: string; item_id: number }> {
  const response = await api.post<{ message: string; item_id: number }>(
    "/admin/gamification/items",
    data
  );

  return response.data;
}

export async function adminUpdateGamificationItem(
  itemId: number,
  data: Partial<AdminCreateStoreItemRequest>
): Promise<{ message: string }> {
  const response = await api.put<{ message: string }>(
    `/admin/gamification/items/${itemId}`,
    data
  );

  return response.data;
}

export async function adminGetGamificationBundles(): Promise<StoreBundle[]> {
  const response = await api.get<StoreBundle[]>("/admin/gamification/bundles");
  return response.data;
}

export async function adminCreateGamificationBundle(
  data: AdminCreateBundleRequest
): Promise<{ message: string; bundle_id: number }> {
  const response = await api.post<{ message: string; bundle_id: number }>(
    "/admin/gamification/bundles",
    data
  );

  return response.data;
}

export async function adminUpdateGamificationBundle(
  bundleId: number,
  data: Partial<AdminCreateBundleRequest>
): Promise<{ message: string }> {
  const response = await api.put<{ message: string }>(
    `/admin/gamification/bundles/${bundleId}`,
    data
  );

  return response.data;
}

export async function adminCreateMilestoneReward(
  data: CreateMilestoneRewardRequest
): Promise<{ message: string; milestone_id: number }> {
  const response = await api.post<{ message: string; milestone_id: number }>(
    "/admin/milestone-rewards",
    data
  );

  return response.data;
}