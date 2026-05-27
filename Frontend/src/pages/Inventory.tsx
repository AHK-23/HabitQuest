import { useEffect, useState, type ReactNode } from "react";
import {
  BadgeCheck,
  Clock,
  Flame,
  Loader2,
  Package,
  Play,
  RefreshCcw,
  Sparkles,
} from "lucide-react";

import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import {
  equipProfileFrame,
  getInventory,
  getStreakRestoreOptions,
  unequipProfileFrame,
  useInventoryItem,
  type StreakRestoreOption,
} from "@/api/storeApi";

import { getMe } from "@/api/authApi";
import type { AuthUser } from "@/types";
import type { UserInventoryItem } from "@/types/gamification";

type InventoryModal =
  | { type: "confirm_use"; item: UserInventoryItem }
  | { type: "choose_streak"; item: UserInventoryItem; options: StreakRestoreOption[] }
  | { type: "result"; title: string; message: string; isError?: boolean }
  | null;

function formatDuration(minutes?: number | null) {
  if (!minutes) return null;

  const days = Math.round(minutes / 1440);

  if (days <= 0) return `${minutes} min`;

  return `${days} day${days > 1 ? "s" : ""}`;
}

function formatItemType(type: string) {
  if (type === "xp_booster") return "XP Booster";
  if (type === "streak_restore") return "Streak Restore";
  if (type === "profile_frame") return "Profile Frame";
  if (type === "coupon") return "Coupon";
  if (type === "special_offer") return "Special Offer";

  return type.replace(/_/g, " ");
}

function canUseItem(item: UserInventoryItem) {
  return ["xp_booster", "streak_restore"].includes(item.item_type);
}

function isProfileFrame(item: UserInventoryItem) {
  return item.item_type === "profile_frame";
}

function getErrorMessage(error: any) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.errors?.inventory_item?.[0] ||
    error?.response?.data?.errors?.streak_restore?.[0] ||
    error?.response?.data?.errors?.restore_target_id?.[0] ||
    error?.response?.data?.errors?.xp_booster?.[0] ||
    "Failed to use item."
  );
}

function getUseDescription(item: UserInventoryItem) {
  if (item.item_type === "xp_booster") {
    return "This will activate the XP booster immediately.";
  }

  if (item.item_type === "profile_frame") {
    return "This will set the profile frame as your active frame.";
  }

  if (item.item_type === "streak_restore") {
    return "You will choose which lost streak to restore. Streaks can only be restored within 24 hours after loss.";
  }

  return "This item will be used.";
}

export default function Inventory() {
  const storedUser = localStorage.getItem("habitquest_user");
  const authUser: AuthUser | null = storedUser ? JSON.parse(storedUser) : null;

  const [items, setItems] = useState<UserInventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [usingItemId, setUsingItemId] = useState<number | null>(null);
  const [modal, setModal] = useState<InventoryModal>(null);
  const [selectedStreakId, setSelectedStreakId] = useState<number | null>(null);

  async function loadInventory() {
    setIsLoading(true);

    try {
      const data = await getInventory();
      setItems(data);
    } catch (error: any) {
      console.error("Failed to load inventory:", error);
      setModal({
        type: "result",
        title: "Inventory Error",
        message:
          error?.response?.data?.message || "Failed to load inventory.",
        isError: true,
      });
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadInventory();
  }, []);

  function closeModal() {
    if (usingItemId) return;

    setModal(null);
    setSelectedStreakId(null);
  }

  async function openUseModal(item: UserInventoryItem) {
    if (item.item_type !== "streak_restore") {
      setModal({ type: "confirm_use", item });
      return;
    }

    setUsingItemId(item.inventory_item_id);

    try {
      const result = await getStreakRestoreOptions();

      if (!result.has_options || result.options.length === 0) {
        setModal({
          type: "result",
          title: "No Streak to Restore",
          message: result.message,
          isError: true,
        });
        return;
      }

      setSelectedStreakId(result.options[0].streak_id);
      setModal({
        type: "choose_streak",
        item,
        options: result.options,
      });
    } catch (error: any) {
      console.error("Failed to load streak restore options:", error);
      setModal({
        type: "result",
        title: "Streak Restore Error",
        message: getErrorMessage(error),
        isError: true,
      });
    } finally {
      setUsingItemId(null);
    }
  }

  async function confirmUseItem(item: UserInventoryItem, restoreTargetId?: number | null) {
    setUsingItemId(item.inventory_item_id);

    try {
      const result = await useInventoryItem(item.inventory_item_id, {
        restore_target_id: restoreTargetId || null,
      });

      setModal({
        type: "result",
        title: "Item Used",
        message: result.message || "Item used successfully.",
        isError: false,
      });

      await loadInventory();
    } catch (error: any) {
      console.error("Failed to use item:", error);

      setModal({
        type: "result",
        title: "Use Item Failed",
        message: getErrorMessage(error),
        isError: true,
      });
    } finally {
      setUsingItemId(null);
      setSelectedStreakId(null);
    }
  }
  async function handleToggleProfileFrame(item: UserInventoryItem) {
  setUsingItemId(item.inventory_item_id);

  try {
    const result = item.is_equipped
      ? await unequipProfileFrame()
      : await equipProfileFrame(item.inventory_item_id);

    setModal({
      type: "result",
      title: item.is_equipped ? "Frame Unequipped" : "Frame Equipped",
      message: result.message,
      isError: false,
    });

    await loadInventory();

    try {
      const freshUser = await getMe();
      localStorage.setItem("habitquest_user", JSON.stringify(freshUser));
    } catch (error) {
      console.error("Failed to refresh user after frame change:", error);
    }
  } catch (error: any) {
    console.error("Failed to toggle profile frame:", error);

    setModal({
      type: "result",
      title: "Profile Frame Error",
      message:
        error?.response?.data?.message ||
        error?.response?.data?.errors?.profile_frame?.[0] ||
        "Failed to update profile frame.",
      isError: true,
    });
  } finally {
    setUsingItemId(null);
  }
}

  return (
    <div className="min-h-screen bg-background">
      <Header
        userName={authUser?.name || "Player"}
        level={authUser?.profile?.current_level || 1}
        streak={0}
      />

      <main className="container px-4 py-8">
        <section className="mb-8 animate-fade-in">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-bold">
                Inventory
              </h1>

              <p className="text-muted-foreground mt-2 font-medium">
                Use XP boosters, streak restores, and profile frames you own.
              </p>

              {isLoading && (
                <p className="text-sm text-muted-foreground mt-2 font-bold flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading inventory...
                </p>
              )}
            </div>

            <Button type="button" variant="outline" onClick={loadInventory}>
              <RefreshCcw className="w-4 h-4 mr-1" />
              Refresh
            </Button>
          </div>
        </section>

        {!isLoading && items.length === 0 && (
          <Card>
            <CardContent className="p-6">
              <p className="text-muted-foreground font-medium">
                Your inventory is empty. Buy items from the store or claim rewards.
              </p>
            </CardContent>
          </Card>
        )}

        <section className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {items.map((item) => (
            <Card
              key={item.user_inventory_id}
              className="border-2 border-border [box-shadow:var(--shadow-brutal)]"
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Package className="w-5 h-5" />
                    {item.name}
                  </CardTitle>

                  <Badge variant="outline">x{item.quantity}</Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {item.image_url && (
                  <div className="rounded-xl border-2 border-border overflow-hidden bg-secondary">
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="w-full max-h-52 object-cover"
                    />
                  </div>
                )}

                <p className="text-sm text-muted-foreground font-medium min-h-10">
                  {item.description || "No description."}
                </p>

                <div className="flex flex-wrap gap-2">
                  <Badge className="gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    {formatItemType(item.item_type)}
                  </Badge>
                  {item.item_type === "profile_frame" && item.is_equipped && (
  <Badge className="bg-success text-white">Equipped</Badge>
)}

                  {item.effect_value !== null &&
                    item.effect_value !== undefined && (
                      <Badge variant="outline">Value: {item.effect_value}</Badge>
                    )}

                  {formatDuration(item.duration_minutes) && (
                    <Badge variant="outline" className="gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {formatDuration(item.duration_minutes)}
                    </Badge>
                  )}
                </div>

{isProfileFrame(item) ? (
  <Button
    type="button"
    variant={item.is_equipped ? "outline" : "gradient"}
    className="w-full"
    disabled={usingItemId === item.inventory_item_id}
    onClick={() => handleToggleProfileFrame(item)}
  >
    <BadgeCheck className="w-4 h-4 mr-1" />
    {usingItemId === item.inventory_item_id
      ? "Updating..."
      : item.is_equipped
      ? "Unequip Frame"
      : "Equip Frame"}
  </Button>
) : canUseItem(item) ? (
  <Button
    type="button"
    variant="gradient"
    className="w-full"
    disabled={usingItemId === item.inventory_item_id}
    onClick={() => openUseModal(item)}
  >
    <Play className="w-4 h-4 mr-1" />
    {usingItemId === item.inventory_item_id
      ? "Checking..."
      : "Use Item"}
  </Button>
) : (
  <Button
    type="button"
    variant="outline"
    className="w-full"
    disabled
  >
    <BadgeCheck className="w-4 h-4 mr-1" />
    Stored Reward
  </Button>
)}
              </CardContent>
            </Card>
          ))}
        </section>
      </main>

      {modal?.type === "confirm_use" && (
        <ModalShell title="Confirm Item Use" onClose={closeModal}>
          <div className="rounded-xl border-2 border-border bg-secondary p-4">
            <p className="font-bold">{modal.item.name}</p>
            <p className="text-sm text-muted-foreground font-medium mt-1">
              {getUseDescription(modal.item)}
            </p>
          </div>

          <ModalActions
            isSubmitting={usingItemId === modal.item.inventory_item_id}
            submitLabel="Confirm Use"
            onCancel={closeModal}
            onSubmit={() => confirmUseItem(modal.item)}
          />
        </ModalShell>
      )}

      {modal?.type === "choose_streak" && (
        <ModalShell title="Choose Streak to Restore" onClose={closeModal}>
          <div className="rounded-xl border-2 border-border bg-secondary p-4">
            <p className="font-bold">{modal.item.name}</p>
            <p className="text-sm text-muted-foreground font-medium mt-1">
              Choose one eligible lost streak. Restore is only available within
              24 hours after streak loss.
            </p>
          </div>

          <div className="space-y-3">
            {modal.options.map((option) => (
              <button
                key={option.streak_id}
                type="button"
                onClick={() => setSelectedStreakId(option.streak_id)}
                className={`w-full rounded-xl border-2 p-3 text-left transition ${
                  selectedStreakId === option.streak_id
                    ? "border-primary bg-primary/10 [box-shadow:var(--shadow-brutal-sm)]"
                    : "border-border bg-secondary hover:bg-muted"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold flex items-center gap-2">
                      <Flame className="w-4 h-4 text-streak" />
                      {option.label}
                    </p>

                    <p className="text-xs text-muted-foreground font-medium mt-1">
                      Previous streak: {option.previous_streak} day(s)
                    </p>

                    {option.restore_expires_at && (
                      <p className="text-xs text-muted-foreground font-medium">
                        Restore expires: {option.restore_expires_at}
                      </p>
                    )}
                  </div>

                  {selectedStreakId === option.streak_id && (
                    <Badge className="bg-primary text-primary-foreground">
                      Selected
                    </Badge>
                  )}
                </div>
              </button>
            ))}
          </div>

          <ModalActions
            isSubmitting={usingItemId === modal.item.inventory_item_id}
            submitLabel="Restore Streak"
            onCancel={closeModal}
            onSubmit={() => confirmUseItem(modal.item, selectedStreakId)}
          />
        </ModalShell>
      )}

      {modal?.type === "result" && (
        <ModalShell title={modal.title} onClose={closeModal}>
          <div
            className={`rounded-xl border-2 p-4 ${
              modal.isError
                ? "border-destructive bg-destructive/10"
                : "border-success bg-success/10"
            }`}
          >
            <p
              className={`font-bold ${
                modal.isError ? "text-destructive" : "text-success"
              }`}
            >
              {modal.message}
            </p>
          </div>

          <div className="flex justify-end">
            <Button type="button" variant="outline" onClick={closeModal}>
              Close
            </Button>
          </div>
        </ModalShell>
      )}
    </div>
  );
}

function ModalShell({
  title,
  children,
  onClose: _onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <Card className="max-h-[90vh] w-full max-w-xl overflow-y-auto border-2 border-border bg-card [box-shadow:var(--shadow-brutal)]">
        <CardHeader className="p-4 pb-2">
          <CardTitle>{title}</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4 p-4 pt-2">{children}</CardContent>
      </Card>
    </div>
  );
}

function ModalActions({
  isSubmitting,
  submitLabel,
  onCancel,
  onSubmit,
}: {
  isSubmitting: boolean;
  submitLabel: string;
  onCancel: () => void;
  onSubmit: () => void;
}) {
  return (
    <div className="flex justify-end gap-3">
      <Button
        type="button"
        variant="outline"
        onClick={onCancel}
        disabled={isSubmitting}
      >
        Cancel
      </Button>

      <Button
        type="button"
        variant="gradient"
        onClick={onSubmit}
        disabled={isSubmitting}
      >
        {isSubmitting ? "Processing..." : submitLabel}
      </Button>
    </div>
  );
}