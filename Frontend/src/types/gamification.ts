export type InventoryItemType =
  | "xp_booster"
  | "streak_restore"
  | "profile_frame"
  | "coupon"
  | "special_offer";

export type InventoryEffectType =
  | "xp_multiplier"
  | "restore_streak"
  | "cosmetic"
  | "discount"
  | "none";

export type MilestoneType =
  | "level"
  | "login_streak"
  | "habit_completion"
  | "badge_earned"
  | "challenge_completion"
  | "special_event";

export type RewardType =
  | "coins"
  | "gems"
  | "coupon"
  | "xp_booster"
  | "streak_restore"
  | "profile_frame"
  | "badge"
  | "inventory_item";

export interface StoreInventoryItem {
  id: number;
  name: string;
  slug: string;
  item_type: InventoryItemType;
  effect_type: InventoryEffectType;
  effect_value?: number | null;
  duration_minutes?: number | null;
  image_url?: string | null;
  description?: string | null;
  coin_price: number;
  gem_price: number;
  stock_quantity?: number | null;
  max_purchase_per_user?: number | null;
}

export interface UserInventoryItem {
  user_inventory_id: number;
  user_id: number;
  inventory_item_id: number;
  quantity: number;
  expires_at?: string | null;
  name: string;
  slug: string;
  item_type: InventoryItemType;
  effect_type: InventoryEffectType;
  effect_value?: number | null;
  duration_minutes?: number | null;
  image_url?: string | null;
  description?: string | null;
  is_active: boolean;
  is_equipped?: boolean;
}

export interface StoreBundleItem {
  inventory_item_id: number;
  quantity: number;
  name: string;
  item_type: InventoryItemType;
  effect_type: InventoryEffectType;
  effect_value?: number | null;
  duration_minutes?: number | null;
}

export interface StoreBundle {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  image_url?: string | null;
  coin_price: number;
  gem_price: number;
  is_active?: boolean;
  items: StoreBundleItem[];
}

export interface StoreResponse {
  items: StoreInventoryItem[];
  bundles: StoreBundle[];
  currency_trades?: StoreCurrencyTrade[];
}
export interface PurchaseResponse {
  message: string;
  item?: {
    id: number;
    name: string;
    item_type: InventoryItemType;
  };
  bundle?: {
    id: number;
    name: string;
  };
  profile: {
    coins: number;
    gems: number;
  };
}
export type StoreCurrency = "coins" | "gems";

export interface StoreCurrencyTrade {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  from_currency: StoreCurrency;
  from_amount: number;
  to_currency: StoreCurrency;
  to_amount: number;
}

export interface TradeCurrencyResponse {
  message: string;
  trade: StoreCurrencyTrade;
  profile: {
    coins: number;
    gems: number;
  };
}

export interface UseInventoryItemResponse {
  message: string;
  item: {
    id: number;
    name: string;
    item_type: InventoryItemType;
    effect_type: InventoryEffectType;
  };
  remaining_quantity: number;
  applied_effect: {
    type: string;
    multiplier?: number;
    duration_minutes?: number;
    expires_at?: string;
    restored_days?: number;
    description?: string;
  };
  profile: {
    total_xp: number;
    current_level: number;
    coins: number;
    gems: number;
    active_profile_frame_id?: number | null;
  };
}

export interface MilestoneRewardItem {
  id: number;
  reward_milestone_id: number;
  reward_type: RewardType;
  reward_name?: string | null;
  reward_value?: number | null;
  inventory_item_id?: number | null;
  quantity: number;
  booster_multiplier?: number | null;
  booster_duration_days?: number | null;
  description?: string | null;
}

export interface MilestoneReward {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  milestone_type: MilestoneType;
  requirement_value: number;
  is_active: boolean;
  is_backward_claimable: boolean;
  is_eligible: boolean;
  is_claimed: boolean;
  can_claim: boolean;
  rewards: MilestoneRewardItem[];
  created_at?: string;
  updated_at?: string;
}

export interface CreateMilestoneRewardRequest {
  name: string;
  description?: string | null;
  milestone_type: MilestoneType;
  requirement_value: number;
  is_backward_claimable?: boolean;
  rewards: Array<{
    reward_type: RewardType;
    reward_name?: string | null;
    reward_value?: number | null;
    inventory_item_id?: number | null;
    quantity?: number;
    booster_multiplier?: 1.5 | 2 | 2.5 | 3 | null;
    booster_duration_days?: number | null;
    description?: string | null;
  }>;
}

export interface ClaimMilestoneResponse {
  message: string;
  milestone_id: number;
  applied_rewards: Array<Record<string, unknown>>;
  profile: {
    total_xp: number;
    current_level: number;
    coins: number;
    gems: number;
  };
}

export interface AdminCreateStoreItemRequest {
  name: string;
  item_type: InventoryItemType;
  effect_type: InventoryEffectType;
  effect_value?: number | null;
  duration_days?: number | null;
  image_url?: string | null;
  description?: string | null;
  is_active?: boolean;
  is_purchasable?: boolean;
  coin_price?: number;
  gem_price?: number;
  stock_quantity?: number | null;
  max_purchase_per_user?: number | null;
}

export interface AdminCreateBundleRequest {
  name: string;
  description?: string | null;
  image_url?: string | null;
  coin_price?: number;
  gem_price?: number;
  is_active?: boolean;
  items: Array<{
    inventory_item_id: number;
    quantity: number;
  }>;
}
export interface LevelMapReward {
  id?: number;
  reward_type: RewardType | "coins" | "gems";
  reward_name?: string | null;
  reward_value?: number | null;
  inventory_item_id?: number | null;
  quantity?: number;
  booster_multiplier?: number | null;
  booster_duration_days?: number | null;
  description?: string | null;
  is_base_reward?: boolean;
}

export interface LevelMapMilestone {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  milestone_type: MilestoneType;
  requirement_value: number;
  is_backward_claimable: boolean;
  is_eligible: boolean;
  is_claimed: boolean;
  can_claim: boolean;
  rewards: LevelMapReward[];
}

export interface LevelMapNode {
  level: number;
  required_total_xp: number;
  is_reached: boolean;
  is_current: boolean;
  is_future: boolean;
  is_future_limit_edge: boolean;
  base_rewards: LevelMapReward[];
  milestones: LevelMapMilestone[];
  has_claimable_reward: boolean;
}

export interface LevelMapResponse {
  current_level: number;
  total_xp: number;
  current_level_xp: number;
  xp_to_next_level: number;
  start_level: number;
  end_level: number;
  future_level_limit: number;
  first_unclaimed_level?: number | null;
  nodes: LevelMapNode[];
}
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