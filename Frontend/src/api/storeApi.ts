import api from "./axios";
import type {
  PurchaseResponse,
  StoreResponse,
  TradeCurrencyResponse,
  UseInventoryItemResponse,
  UserInventoryItem,
} from "@/types/gamification";

export type StreakRestoreOption = {
  streak_id: number;
  label: string;
  streak_type: "login_streak" | "category_streak";
  category_id?: number | null;
  category_name?: string | null;
  category_slug?: string | null;
  previous_streak: number;
  current_streak: number;
  longest_streak: number;
  broken_at?: string | null;
  restore_expires_at?: string | null;
};

export type StreakRestoreOptionsResponse = {
  options: StreakRestoreOption[];
  has_options: boolean;
  message: string;
};

export async function getStore(): Promise<StoreResponse> {
  const response = await api.get<StoreResponse>("/store");
  return response.data;
}

export async function buyStoreItem(itemId: number): Promise<PurchaseResponse> {
  const response = await api.post<PurchaseResponse>(
    `/store/items/${itemId}/buy`
  );

  return response.data;
}

export async function buyStoreBundle(
  bundleId: number
): Promise<PurchaseResponse> {
  const response = await api.post<PurchaseResponse>(
    `/store/bundles/${bundleId}/buy`
  );

  return response.data;
}

export async function tradeStoreCurrency(
  tradeId: number
): Promise<TradeCurrencyResponse> {
  const response = await api.post<TradeCurrencyResponse>(
    `/store/currency-trades/${tradeId}/trade`
  );

  return response.data;
}

export async function getInventory(): Promise<UserInventoryItem[]> {
  const response = await api.get<UserInventoryItem[]>("/inventory");
  return response.data;
}

export async function getStreakRestoreOptions(): Promise<StreakRestoreOptionsResponse> {
  const response = await api.get<StreakRestoreOptionsResponse>(
    "/inventory/streak-restore-options"
  );

  return response.data;
}

export async function useInventoryItem(
  inventoryItemId: number,
  payload?: {
    restore_target_id?: number | null;
  }
): Promise<UseInventoryItemResponse> {
  const response = await api.post<UseInventoryItemResponse>(
    `/inventory/${inventoryItemId}/use`,
    payload || {}
  );

  return response.data;
}
export async function equipProfileFrame(
  inventoryItemId: number
): Promise<{
  message: string;
  profile_frame: {
    id: number;
    name: string;
    slug?: string | null;
    image_url?: string | null;
    description?: string | null;
  };
}> {
  const response = await api.post(
    `/inventory/profile-frames/${inventoryItemId}/equip`
  );

  return response.data;
}

export async function unequipProfileFrame(): Promise<{ message: string }> {
  const response = await api.delete("/inventory/profile-frames/unequip");
  return response.data;
}