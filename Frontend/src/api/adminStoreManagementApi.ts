import api from "./axios";

export type StoreItemType =
  | "xp_booster"
  | "streak_restore"
  | "profile_frame"
  | "coupon"
  | "special_offer";

export type StoreEffectType =
  | "xp_multiplier"
  | "restore_streak"
  | "cosmetic"
  | "discount"
  | "none";

export type StoreCurrency = "coins" | "gems";

export type AdminStoreItem = {
  id: number;
  name: string;
  slug: string;
  item_type: StoreItemType;
  effect_type: StoreEffectType;
  effect_value?: number | string | null;
  duration_minutes?: number | null;
  image_url?: string | null;
  description?: string | null;
  is_active: number | boolean;
  is_purchasable: number | boolean;
  coin_price: number;
  gem_price: number;
  stock_quantity?: number | null;
  max_purchase_per_user?: number | null;
  created_by?: number | null;
  updated_by?: number | null;
  created_at?: string;
  updated_at?: string;
  is_sold?: boolean;
can_delete?: boolean;
store_status?: "not_selling" | "selling" | "sold";
};
export type AdminSoldHistory = {
  id: number;
  user_id: number;
  buyer_name: string;
  buyer_email: string;
  purchasable_type: "inventory_item" | "store_bundle";
  purchasable_id: number;
  item_name: string;
  item_type?: string | null;
  coin_price: number;
  gem_price: number;
  quantity: number;
  purchased_at: string;
};

export type AdminStoreBundleItem = {
  inventory_item_id: number;
  name: string;
  item_type: StoreItemType;
  effect_type: StoreEffectType;
  effect_value?: number | string | null;
  image_url?: string | null;
  quantity: number;
};

export type AdminStoreBundle = {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  image_url?: string | null;
  coin_price: number;
  gem_price: number;
  is_active: boolean | number;
  created_by?: number | null;
  updated_by?: number | null;
  created_at?: string;
  updated_at?: string;
  items: AdminStoreBundleItem[];
  is_sold?: boolean;
can_delete?: boolean;
store_status?: "not_selling" | "selling" | "sold";
};

export type AdminCurrencyTrade = {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  from_currency: StoreCurrency;
  from_amount: number;
  to_currency: StoreCurrency;
  to_amount: number;
  is_active: boolean | number;
  created_by?: number | null;
  updated_by?: number | null;
  created_at?: string;
  updated_at?: string;
};

export type AdminStoreManagementResponse = {
  items: AdminStoreItem[];
  bundles: AdminStoreBundle[];
  currency_trades: AdminCurrencyTrade[];

  sold_history?: AdminSoldHistory[];

  not_selling_items?: AdminStoreItem[];
  selling_items?: AdminStoreItem[];
  sold_items?: AdminStoreItem[];

  not_selling_bundles?: AdminStoreBundle[];
  selling_bundles?: AdminStoreBundle[];
  sold_bundles?: AdminStoreBundle[];
};

export type CreateStoreItemRequest = {
  name: string;
  item_type: StoreItemType;
  effect_type?: StoreEffectType;
  effect_value?: number | null;
  duration_minutes?: number | null;
  image_url?: string | null;
  description?: string | null;
  stock_quantity?: number | null;
  max_purchase_per_user?: number | null;
};

export type CreateProfileFrameRequest = {
  name: string;
  image_url: string;
  description?: string | null;
};

export type SellStoreItemRequest = {
  coin_price: number;
  gem_price: number;
  is_purchasable: boolean;
  is_active: boolean;
};

export type CreateStoreBundleRequest = {
  name: string;
  description?: string | null;
  image_url?: string | null;
  items: Array<{
    inventory_item_id: number;
    quantity: number;
  }>;
};

export type SellStoreBundleRequest = {
  coin_price: number;
  gem_price: number;
  is_active: boolean;
};

export type CreateCurrencyTradeRequest = {
  name: string;
  description?: string | null;
  from_currency: StoreCurrency;
  from_amount: number;
  to_currency: StoreCurrency;
  to_amount: number;
  is_active: boolean;
};

export async function deleteAdminStoreItem(
  itemId: number
): Promise<{ message: string; item_id: number }> {
  const response = await api.delete(`/admin/store-management/items/${itemId}`);
  return response.data;
}

export async function deleteAdminStoreBundle(
  bundleId: number
): Promise<{ message: string; bundle_id: number }> {
  const response = await api.delete(`/admin/store-management/bundles/${bundleId}`);
  return response.data;
}

export async function getAdminStoreManagement(): Promise<AdminStoreManagementResponse> {
  const response = await api.get<AdminStoreManagementResponse>(
    "/admin/store-management"
  );

  return response.data;
}

export async function createAdminStoreItem(
  payload: CreateStoreItemRequest
): Promise<{ message: string; item_id: number }> {
  const response = await api.post("/admin/store-management/items", payload);
  return response.data;
}

export async function createAdminProfileFrame(
  payload: CreateProfileFrameRequest
): Promise<{ message: string; item_id: number }> {
  const response = await api.post(
    "/admin/store-management/profile-frames",
    payload
  );

  return response.data;
}

export async function sellAdminStoreItem(
  itemId: number,
  payload: SellStoreItemRequest
): Promise<{ message: string; item_id: number }> {
  const response = await api.patch(
    `/admin/store-management/items/${itemId}/sell`,
    payload
  );

  return response.data;
}

export async function createAdminStoreBundle(
  payload: CreateStoreBundleRequest
): Promise<{ message: string; bundle_id: number }> {
  const response = await api.post("/admin/store-management/bundles", payload);
  return response.data;
}

export async function sellAdminStoreBundle(
  bundleId: number,
  payload: SellStoreBundleRequest
): Promise<{ message: string; bundle_id: number }> {
  const response = await api.patch(
    `/admin/store-management/bundles/${bundleId}/sell`,
    payload
  );

  return response.data;
}

export async function createAdminCurrencyTrade(
  payload: CreateCurrencyTradeRequest
): Promise<{ message: string; trade_id: number }> {
  const response = await api.post(
    "/admin/store-management/currency-trades",
    payload
  );

  return response.data;
}

export async function uploadAdminStoreImage(
  image: File,
  folder = "store"
): Promise<{ message: string; image_url: string; path: string }> {
  const formData = new FormData();

  formData.append("image", image);
  formData.append("folder", folder);

  const response = await api.post("/admin/store-management/images", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
}