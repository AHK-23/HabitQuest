import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Coins,
  History,
  ImagePlus,
  Loader2,
  Package,
  Plus,
  RefreshCcw,
  ShoppingBag,
  Trash2,
  Upload,
} from "lucide-react";

import { AdminHeader } from "@/components/AdminHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import {
  createAdminCurrencyTrade,
  createAdminProfileFrame,
  createAdminStoreBundle,
  createAdminStoreItem,
  deleteAdminStoreBundle,
  deleteAdminStoreItem,
  getAdminStoreManagement,
  sellAdminStoreBundle,
  sellAdminStoreItem,
  uploadAdminStoreImage,
  type AdminCurrencyTrade,
  type AdminSoldHistory,
  type AdminStoreBundle,
  type AdminStoreItem,
  type AdminStoreManagementResponse,
  type CreateCurrencyTradeRequest,
  type CreateStoreBundleRequest,
  type CreateStoreItemRequest,
  type SellStoreBundleRequest,
  type SellStoreItemRequest,
  type StoreEffectType,
  type StoreItemType,
} from "@/api/adminStoreManagementApi";

type ModalType =
  | "create_item"
  | "create_profile_frame"
  | "create_bundle"
  | "sell_item"
  | "sell_bundle"
  | "create_trade"
  | null;

type SellTarget =
  | { type: "item"; item: AdminStoreItem }
  | { type: "bundle"; bundle: AdminStoreBundle }
  | null;

type DeleteTarget =
  | { type: "item"; item: AdminStoreItem }
  | { type: "bundle"; bundle: AdminStoreBundle }
  | null;

const itemTypes: StoreItemType[] = [
  "xp_booster",
  "streak_restore",
  "coupon",
  "special_offer",
];

function isActive(value: boolean | number | undefined) {
  return value === true || value === 1;
}

function formatItemType(type: string) {
  return type.replace(/_/g, " ");
}

function formatDuration(minutes?: number | null) {
  if (!minutes) return "No duration";

  const days = Math.round(minutes / 1440);

  if (days >= 1) {
    return `${days} day${days > 1 ? "s" : ""}`;
  }

  return `${minutes} min`;
}

function formatDateTime(value?: string | null) {
  if (!value) return "N/A";

  return new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getAutoEffectType(itemType: StoreItemType): StoreEffectType {
  if (itemType === "xp_booster") return "xp_multiplier";
  if (itemType === "streak_restore") return "restore_streak";
  if (itemType === "coupon") return "discount";
  if (itemType === "special_offer") return "none";
  return "none";
}

function getAutoItemName(form: CreateStoreItemRequest) {
  if (form.item_type === "xp_booster") {
    const multiplier = form.effect_value || 2;
    const days = Math.round((form.duration_minutes || 1440) / 1440);

    return `${multiplier}x XP Booster - ${days} Day${days > 1 ? "s" : ""}`;
  }

  if (form.item_type === "streak_restore") {
    return "Streak Restore";
  }

  if (form.item_type === "coupon") {
    return "Store Coupon";
  }

  if (form.item_type === "special_offer") {
    return "Special Offer";
  }

  return "Store Item";
}

function getItemStatusLabel(item: AdminStoreItem) {
  if (item.store_status === "sold") return "Sold";
  if (item.store_status === "selling") return "Selling";
  return "Not Selling";
}

export default function AdminStoreManagement() {
  const [storeData, setStoreData] =
    useState<AdminStoreManagementResponse | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [modalType, setModalType] = useState<ModalType>(null);
  const [sellTarget, setSellTarget] = useState<SellTarget>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [itemForm, setItemForm] = useState<CreateStoreItemRequest>({
    name: "",
    item_type: "xp_booster",
    effect_type: "xp_multiplier",
    effect_value: 2,
    duration_minutes: 1440,
    image_url: "",
    description: "",
    stock_quantity: null,
    max_purchase_per_user: null,
  });

  const [profileFrameForm, setProfileFrameForm] = useState({
    name: "",
    image_url: "",
    description: "",
  });

  const [bundleForm, setBundleForm] = useState<CreateStoreBundleRequest>({
    name: "",
    description: "",
    image_url: "",
    items: [],
  });

  const [sellForm, setSellForm] = useState({
    coin_price: 100,
    gem_price: 0,
    is_active: true,
    is_purchasable: true,
  });

  const [tradeForm, setTradeForm] = useState<CreateCurrencyTradeRequest>({
    name: "Trade 100 Coins for 10 Gems",
    description: "",
    from_currency: "coins",
    from_amount: 100,
    to_currency: "gems",
    to_amount: 10,
    is_active: true,
  });

  const items = storeData?.items || [];
  const bundles = storeData?.bundles || [];
  const trades = storeData?.currency_trades || [];

  const notSellingItems = storeData?.not_selling_items || [];
  const sellingItems = storeData?.selling_items || [];

  const notSellingBundles = storeData?.not_selling_bundles || [];
  const sellingBundles = storeData?.selling_bundles || [];

  const soldHistory = storeData?.sold_history || [];

  const profileFrames = useMemo(
    () => items.filter((item) => item.item_type === "profile_frame"),
    [items]
  );

  const bundleSelectableItems = items.filter(
    (item) => item.store_status !== "sold"
  );

  async function loadStoreManagement() {
    setIsLoading(true);

    try {
      const data = await getAdminStoreManagement();
      setStoreData(data);
    } catch (error) {
      console.error("Failed to load store management:", error);
      setStoreData(null);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadStoreManagement();
  }, []);

  function resetErrors() {
    setFormError("");
  }

  function closeModal() {
    if (isSubmitting) return;

    setModalType(null);
    setSellTarget(null);
    resetErrors();
  }

  function openCreateItemModal() {
    setItemForm({
      name: "",
      item_type: "xp_booster",
      effect_type: "xp_multiplier",
      effect_value: 2,
      duration_minutes: 1440,
      image_url: "",
      description: "",
      stock_quantity: null,
      max_purchase_per_user: null,
    });

    resetErrors();
    setModalType("create_item");
  }

  function openCreateProfileFrameModal() {
    setProfileFrameForm({
      name: "",
      image_url: "",
      description: "",
    });

    resetErrors();
    setModalType("create_profile_frame");
  }

  function openCreateBundleModal() {
    setBundleForm({
      name: "",
      description: "",
      image_url: "",
      items: [],
    });

    resetErrors();
    setModalType("create_bundle");
  }

  function openSellItemModal(item: AdminStoreItem) {
    if (item.store_status === "selling" || item.store_status === "sold") {
      return;
    }

    setSellTarget({ type: "item", item });

    setSellForm({
      coin_price: Number(item.coin_price || 0),
      gem_price: Number(item.gem_price || 0),
      is_active: true,
      is_purchasable: true,
    });

    resetErrors();
    setModalType("sell_item");
  }

  function openSellBundleModal(bundle: AdminStoreBundle) {
    if (bundle.store_status === "selling" || bundle.store_status === "sold") {
      return;
    }

    setSellTarget({ type: "bundle", bundle });

    setSellForm({
      coin_price: Number(bundle.coin_price || 0),
      gem_price: Number(bundle.gem_price || 0),
      is_active: true,
      is_purchasable: true,
    });

    resetErrors();
    setModalType("sell_bundle");
  }

  function openCreateTradeModal() {
    setTradeForm({
      name: "Trade 100 Coins for 10 Gems",
      description: "",
      from_currency: "coins",
      from_amount: 100,
      to_currency: "gems",
      to_amount: 10,
      is_active: true,
    });

    resetErrors();
    setModalType("create_trade");
  }

  function openDeleteItemModal(item: AdminStoreItem) {
    setDeleteTarget({ type: "item", item });
    setFormError("");
  }

  function openDeleteBundleModal(bundle: AdminStoreBundle) {
    setDeleteTarget({ type: "bundle", bundle });
    setFormError("");
  }

  function closeDeleteModal() {
    if (isSubmitting) return;

    setDeleteTarget(null);
    setFormError("");
  }

  async function uploadImageForForm(
    file: File,
    target: "item" | "frame" | "bundle"
  ) {
    try {
      const folder =
        target === "frame"
          ? "profile-frames"
          : target === "bundle"
          ? "bundles"
          : "store";

      const result = await uploadAdminStoreImage(file, folder);

      if (target === "item") {
        setItemForm((prev) => ({ ...prev, image_url: result.image_url }));
      }

      if (target === "frame") {
        setProfileFrameForm((prev) => ({
          ...prev,
          image_url: result.image_url,
        }));
      }

      if (target === "bundle") {
        setBundleForm((prev) => ({ ...prev, image_url: result.image_url }));
      }
    } catch (error: any) {
      console.error("Image upload failed:", error);
      setFormError(
        error?.response?.data?.message || "Image upload failed. Please try again."
      );
    }
  }

  async function submitCreateItem() {
    setIsSubmitting(true);
    setFormError("");

    try {
      const autoName = getAutoItemName(itemForm);
      const autoEffectType = getAutoEffectType(itemForm.item_type);

      await createAdminStoreItem({
        ...itemForm,
        name: autoName,
        effect_type: autoEffectType,
        image_url: itemForm.image_url || null,
        description:
          itemForm.item_type === "coupon" ||
          itemForm.item_type === "special_offer"
            ? itemForm.description || null
            : null,
        effect_value:
          itemForm.item_type === "xp_booster"
            ? Number(itemForm.effect_value || 2)
            : itemForm.item_type === "streak_restore"
            ? 1
            : null,
        duration_minutes:
          itemForm.item_type === "xp_booster"
            ? Number(itemForm.duration_minutes || 1440)
            : null,
      });

      closeModal();
      await loadStoreManagement();
    } catch (error: any) {
      console.error("Create item failed:", error);
      setFormError(error?.response?.data?.message || "Failed to create item.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function submitCreateProfileFrame() {
    setIsSubmitting(true);
    setFormError("");

    try {
      await createAdminProfileFrame({
        name: profileFrameForm.name,
        image_url: profileFrameForm.image_url,
        description: profileFrameForm.description || null,
      });

      closeModal();
      await loadStoreManagement();
    } catch (error: any) {
      console.error("Create profile frame failed:", error);
      setFormError(
        error?.response?.data?.message || "Failed to create profile frame."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function submitCreateBundle() {
    setIsSubmitting(true);
    setFormError("");

    try {
      await createAdminStoreBundle({
        ...bundleForm,
        image_url: bundleForm.image_url || null,
        description: bundleForm.description || null,
        items: bundleForm.items.filter(
          (item) => item.inventory_item_id && item.quantity > 0
        ),
      });

      closeModal();
      await loadStoreManagement();
    } catch (error: any) {
      console.error("Create bundle failed:", error);
      setFormError(error?.response?.data?.message || "Failed to create bundle.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function submitSellSettings() {
    if (!sellTarget) return;

    setIsSubmitting(true);
    setFormError("");

    try {
      if (sellTarget.type === "item") {
        const payload: SellStoreItemRequest = {
          coin_price: Number(sellForm.coin_price),
          gem_price: Number(sellForm.gem_price),
          is_active: sellForm.is_active,
          is_purchasable: sellForm.is_purchasable,
        };

        await sellAdminStoreItem(sellTarget.item.id, payload);
      }

      if (sellTarget.type === "bundle") {
        const payload: SellStoreBundleRequest = {
          coin_price: Number(sellForm.coin_price),
          gem_price: Number(sellForm.gem_price),
          is_active: sellForm.is_active,
        };

        await sellAdminStoreBundle(sellTarget.bundle.id, payload);
      }

      closeModal();
      await loadStoreManagement();
    } catch (error: any) {
      console.error("Sell settings failed:", error);
      setFormError(
        error?.response?.data?.message || "Failed to update selling settings."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function submitCreateTrade() {
    setIsSubmitting(true);
    setFormError("");

    try {
      await createAdminCurrencyTrade({
        ...tradeForm,
        from_amount: Number(tradeForm.from_amount),
        to_amount: Number(tradeForm.to_amount),
      });

      closeModal();
      await loadStoreManagement();
    } catch (error: any) {
      console.error("Create trade failed:", error);
      setFormError(
        error?.response?.data?.message || "Failed to create currency trade."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function submitDelete() {
    if (!deleteTarget) return;

    setIsSubmitting(true);
    setFormError("");

    try {
      if (deleteTarget.type === "item") {
        await deleteAdminStoreItem(deleteTarget.item.id);
      }

      if (deleteTarget.type === "bundle") {
        await deleteAdminStoreBundle(deleteTarget.bundle.id);
      }

      setDeleteTarget(null);
      await loadStoreManagement();
    } catch (error: any) {
      console.error("Delete failed:", error);
      setFormError(
        error?.response?.data?.message ||
          error?.response?.data?.errors?.item?.[0] ||
          error?.response?.data?.errors?.bundle?.[0] ||
          "Delete failed."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function addBundleItem() {
    const firstItem = bundleSelectableItems[0];

    if (!firstItem) {
      setFormError("Create at least one unsold item before creating a bundle.");
      return;
    }

    setBundleForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          inventory_item_id: firstItem.id,
          quantity: 1,
        },
      ],
    }));
  }

  function updateBundleItem(
    index: number,
    field: "inventory_item_id" | "quantity",
    value: number
  ) {
    setBundleForm((prev) => ({
      ...prev,
      items: prev.items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      ),
    }));
  }

  function removeBundleItem(index: number) {
    setBundleForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, itemIndex) => itemIndex !== index),
    }));
  }

  return (
    <div className="min-h-screen bg-background">
      <AdminHeader />

      <main className="container px-4 py-8">
        <section className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-black flex items-center gap-2">
                <ShoppingBag className="h-8 w-8 text-primary" />
                Store Management
              </h1>

              <p className="text-muted-foreground mt-2 font-medium">
                Create store items first, set selling price later, and track sold
                history.
              </p>

              {isLoading && (
                <p className="mt-2 flex items-center gap-2 text-sm font-bold text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading store data...
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={loadStoreManagement}>
                <RefreshCcw className="h-4 w-4 mr-1" />
                Refresh
              </Button>

              <Button type="button" variant="gradient" onClick={openCreateItemModal}>
                <Plus className="h-4 w-4 mr-1" />
                Create Item
              </Button>

              <Button
                type="button"
                variant="gradient"
                onClick={openCreateProfileFrameModal}
              >
                <ImagePlus className="h-4 w-4 mr-1" />
                Create Profile Frame
              </Button>

              <Button type="button" variant="gradient" onClick={openCreateBundleModal}>
                <Package className="h-4 w-4 mr-1" />
                Create Bundle
              </Button>

              <Button type="button" variant="outline" onClick={openCreateTradeModal}>
                <Coins className="h-4 w-4 mr-1" />
                Create Trade
              </Button>
            </div>
          </div>
        </section>

        <section className="mb-8 grid md:grid-cols-5 gap-4">
          <StatCard label="All Items" value={items.length} />
          <StatCard label="Bundles" value={bundles.length} />
          <StatCard label="Profile Frames" value={profileFrames.length} />
          <StatCard label="Trades" value={trades.length} />
          <StatCard label="Sold History" value={soldHistory.length} />
        </section>

        <section className="mb-8 grid xl:grid-cols-3 gap-6">
          <Card className="border-2 border-border [box-shadow:var(--shadow-brutal)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Not Selling / Draft
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3 max-h-[720px] overflow-y-auto pr-2">
              {[...notSellingItems, ...notSellingBundles].length === 0 && (
                <p className="text-sm font-bold text-muted-foreground">
                  No draft items or bundles.
                </p>
              )}

              {notSellingItems.map((item) => (
                <StoreItemMiniCard
                  key={`draft-item-${item.id}`}
                  item={item}
                  mode="draft"
                  onSell={() => openSellItemModal(item)}
                  onDelete={() => openDeleteItemModal(item)}
                />
              ))}

              {notSellingBundles.map((bundle) => (
                <StoreBundleMiniCard
                  key={`draft-bundle-${bundle.id}`}
                  bundle={bundle}
                  mode="draft"
                  onSell={() => openSellBundleModal(bundle)}
                  onDelete={() => openDeleteBundleModal(bundle)}
                />
              ))}
            </CardContent>
          </Card>

          <Card className="border-2 border-border [box-shadow:var(--shadow-brutal)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5" />
                Currently Selling
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3 max-h-[720px] overflow-y-auto pr-2">
              {[...sellingItems, ...sellingBundles].length === 0 && (
                <p className="text-sm font-bold text-muted-foreground">
                  No items or bundles are currently selling.
                </p>
              )}

              {sellingItems.map((item) => (
                <StoreItemMiniCard
                  key={`selling-item-${item.id}`}
                  item={item}
                  mode="selling"
                  onDelete={() => openDeleteItemModal(item)}
                />
              ))}

              {sellingBundles.map((bundle) => (
                <StoreBundleMiniCard
                  key={`selling-bundle-${bundle.id}`}
                  bundle={bundle}
                  mode="selling"
                  onDelete={() => openDeleteBundleModal(bundle)}
                />
              ))}
            </CardContent>
          </Card>

          <Card className="border-2 border-border [box-shadow:var(--shadow-brutal)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                Sold History
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3 max-h-[720px] overflow-y-auto pr-2">
              {soldHistory.length === 0 && (
                <p className="text-sm font-bold text-muted-foreground">
                  No sold history yet.
                </p>
              )}

              {soldHistory.map((history) => (
                <SoldHistoryRow key={history.id} history={history} />
              ))}
            </CardContent>
          </Card>
        </section>

        <section className="grid xl:grid-cols-2 gap-6">
          <Card className="border-2 border-border [box-shadow:var(--shadow-brutal)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Coins className="h-5 w-5" />
                Coin / Gem Trading
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3">
              {trades.map((trade) => (
                <CurrencyTradeRow key={trade.id} trade={trade} />
              ))}

              {trades.length === 0 && (
                <p className="text-sm font-bold text-muted-foreground">
                  No currency trades created yet.
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="border-2 border-border [box-shadow:var(--shadow-brutal)]">
  <CardHeader>
    <CardTitle className="flex items-center gap-2">
      <ImagePlus className="h-5 w-5" />
      Profile Frame Overview
    </CardTitle>
  </CardHeader>

  <CardContent className="space-y-3">
    {profileFrames.map((frame) => (
      <div
        key={frame.id}
        className="rounded-xl border-2 border-border bg-secondary p-3"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {frame.image_url ? (
              <img
                src={frame.image_url}
                alt={frame.name}
                className="h-12 w-12 rounded-xl border-2 border-border object-cover bg-background"
              />
            ) : (
              <div className="h-12 w-12 rounded-xl border-2 border-border bg-background flex items-center justify-center">
                <ImagePlus className="h-5 w-5 text-muted-foreground" />
              </div>
            )}

            <div className="min-w-0">
              <p className="font-bold truncate">{frame.name}</p>
              <p className="text-xs text-muted-foreground font-medium">
                {getItemStatusLabel(frame)} • {frame.coin_price} coins •{" "}
                {frame.gem_price} gems
              </p>
            </div>
          </div>

          <Badge variant="outline">{getItemStatusLabel(frame)}</Badge>
        </div>

        {frame.store_status === "not_selling" && (
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button
              type="button"
              size="sm"
              variant="gradient"
              onClick={() => openSellItemModal(frame)}
            >
              Sell / Set Price
            </Button>

            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={() => openDeleteItemModal(frame)}
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Delete
            </Button>
          </div>
        )}

        {frame.store_status === "selling" && (
          <Button
            type="button"
            size="sm"
            variant="destructive"
            className="mt-3 w-full"
            onClick={() => openDeleteItemModal(frame)}
          >
            <Trash2 className="h-4 w-4 mr-1" />
            Delete
          </Button>
        )}

        {frame.store_status === "sold" && (
          <p className="mt-3 text-xs font-bold text-muted-foreground">
            Sold profile frame is locked and kept in sold history.
          </p>
        )}
      </div>
    ))}

    {profileFrames.length === 0 && (
      <p className="text-sm font-bold text-muted-foreground">
        No profile frames created yet.
      </p>
    )}
  </CardContent>
</Card>
        </section>
      </main>

      {modalType === "create_item" && (
        <ModalShell title="Create Store Item" onClose={closeModal}>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Item Type">
              <select
                value={itemForm.item_type}
                onChange={(event) => {
                  const nextType = event.target.value as StoreItemType;

                  setItemForm((prev) => ({
                    ...prev,
                    item_type: nextType,
                    effect_type: getAutoEffectType(nextType),
                    effect_value:
                      nextType === "xp_booster"
                        ? 2
                        : nextType === "streak_restore"
                        ? 1
                        : null,
                    duration_minutes: nextType === "xp_booster" ? 1440 : null,
                    description:
                      nextType === "coupon" || nextType === "special_offer"
                        ? prev.description
                        : "",
                  }));
                }}
                className="h-10 w-full rounded-md border-2 border-border bg-background px-3"
              >
                {itemTypes.map((type) => (
                  <option key={type} value={type}>
                    {formatItemType(type)}
                  </option>
                ))}
              </select>
            </Field>

            {itemForm.item_type === "xp_booster" && (
              <>
                <Field label="XP Boost Amount">
                  <select
                    value={itemForm.effect_value ?? 2}
                    onChange={(event) =>
                      setItemForm((prev) => ({
                        ...prev,
                        effect_value: Number(event.target.value),
                      }))
                    }
                    className="h-10 w-full rounded-md border-2 border-border bg-background px-3"
                  >
                    <option value={1.5}>1.5x</option>
                    <option value={2}>2x</option>
                    <option value={3}>3x</option>
                    <option value={4}>4x</option>
                    <option value={5}>5x</option>
                  </select>
                </Field>

                <Field label="Duration">
                  <select
                    value={Math.round((itemForm.duration_minutes || 1440) / 1440)}
                    onChange={(event) =>
                      setItemForm((prev) => ({
                        ...prev,
                        duration_minutes: Number(event.target.value) * 1440,
                      }))
                    }
                    className="h-10 w-full rounded-md border-2 border-border bg-background px-3"
                  >
                    <option value={1}>1 day</option>
                    <option value={2}>2 days</option>
                    <option value={3}>3 days</option>
                    <option value={4}>4 days</option>
                    <option value={5}>5 days</option>
                    <option value={6}>6 days</option>
                    <option value={7}>7 days</option>
                  </select>
                </Field>
              </>
            )}

            <Field label="Image URL or Upload">
              <ImageInput
                value={itemForm.image_url || ""}
                onUrlChange={(value) =>
                  setItemForm((prev) => ({ ...prev, image_url: value }))
                }
                onFileChange={(file) => uploadImageForForm(file, "item")}
              />
            </Field>
          </div>

          {(itemForm.item_type === "coupon" ||
            itemForm.item_type === "special_offer") && (
            <Field label="Description">
              <Textarea
                value={itemForm.description || ""}
                onChange={(event) =>
                  setItemForm((prev) => ({
                    ...prev,
                    description: event.target.value,
                  }))
                }
                placeholder="Describe the coupon or special offer"
              />
            </Field>
          )}

          {itemForm.item_type === "streak_restore" && (
            <div className="rounded-xl border-2 border-border bg-secondary p-3">
              <p className="font-bold">Streak Restore</p>
              <p className="text-sm font-medium text-muted-foreground">
                No extra fields needed. This item restores one eligible lost streak.
              </p>
            </div>
          )}

          <ModalActions
            error={formError}
            isSubmitting={isSubmitting}
            submitLabel="Create Item"
            onCancel={closeModal}
            onSubmit={submitCreateItem}
          />
        </ModalShell>
      )}

      {modalType === "create_profile_frame" && (
        <ModalShell title="Create Profile Frame" onClose={closeModal}>
          <Field label="Name">
            <Input
              value={profileFrameForm.name}
              onChange={(event) =>
                setProfileFrameForm((prev) => ({
                  ...prev,
                  name: event.target.value,
                }))
              }
            />
          </Field>

          <Field label="Frame Image URL or Upload">
            <ImageInput
              value={profileFrameForm.image_url}
              onUrlChange={(value) =>
                setProfileFrameForm((prev) => ({
                  ...prev,
                  image_url: value,
                }))
              }
              onFileChange={(file) => uploadImageForForm(file, "frame")}
            />
          </Field>

          <Field label="Description">
            <Textarea
              value={profileFrameForm.description}
              onChange={(event) =>
                setProfileFrameForm((prev) => ({
                  ...prev,
                  description: event.target.value,
                }))
              }
            />
          </Field>

          <ModalActions
            error={formError}
            isSubmitting={isSubmitting}
            submitLabel="Create Profile Frame"
            onCancel={closeModal}
            onSubmit={submitCreateProfileFrame}
          />
        </ModalShell>
      )}

      {modalType === "create_bundle" && (
        <ModalShell title="Create Bundle" onClose={closeModal}>
          <Field label="Bundle Name">
            <Input
              value={bundleForm.name}
              onChange={(event) =>
                setBundleForm((prev) => ({ ...prev, name: event.target.value }))
              }
            />
          </Field>

          <Field label="Image URL or Upload">
            <ImageInput
              value={bundleForm.image_url || ""}
              onUrlChange={(value) =>
                setBundleForm((prev) => ({ ...prev, image_url: value }))
              }
              onFileChange={(file) => uploadImageForForm(file, "bundle")}
            />
          </Field>

          <Field label="Description">
            <Textarea
              value={bundleForm.description || ""}
              onChange={(event) =>
                setBundleForm((prev) => ({
                  ...prev,
                  description: event.target.value,
                }))
              }
            />
          </Field>

          <div className="rounded-xl border-2 border-border bg-secondary p-3">
            <div className="flex items-center justify-between gap-3">
              <p className="font-bold">Bundle Items</p>

              <Button type="button" size="sm" onClick={addBundleItem}>
                <Plus className="h-4 w-4 mr-1" />
                Add Item
              </Button>
            </div>

            <div className="mt-3 space-y-2">
              {bundleForm.items.map((item, index) => (
                <div key={index} className="grid grid-cols-[1fr_90px_auto] gap-2">
                  <select
                    value={item.inventory_item_id}
                    onChange={(event) =>
                      updateBundleItem(
                        index,
                        "inventory_item_id",
                        Number(event.target.value)
                      )
                    }
                    className="h-10 rounded-md border-2 border-border bg-background px-3"
                  >
                    {bundleSelectableItems.map((storeItem) => (
                      <option key={storeItem.id} value={storeItem.id}>
                        {storeItem.name}
                      </option>
                    ))}
                  </select>

                  <Input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(event) =>
                      updateBundleItem(index, "quantity", Number(event.target.value))
                    }
                  />

                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => removeBundleItem(index)}
                  >
                    Remove
                  </Button>
                </div>
              ))}

              {bundleForm.items.length === 0 && (
                <p className="text-sm font-bold text-muted-foreground">
                  No bundle items added yet.
                </p>
              )}
            </div>
          </div>

          <ModalActions
            error={formError}
            isSubmitting={isSubmitting}
            submitLabel="Create Bundle"
            onCancel={closeModal}
            onSubmit={submitCreateBundle}
          />
        </ModalShell>
      )}

      {(modalType === "sell_item" || modalType === "sell_bundle") && (
        <ModalShell title="Sell / Set Price" onClose={closeModal}>
          <div className="rounded-xl border-2 border-border bg-secondary p-3">
            <p className="font-bold">
              {sellTarget?.type === "item"
                ? sellTarget.item.name
                : sellTarget?.bundle.name}
            </p>
            <p className="text-sm text-muted-foreground font-medium">
              Once this is set to selling, the only available admin action will be
              Delete until it is sold.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <PricePicker
              label="Coin Price"
              value={sellForm.coin_price}
              min={0}
              max={5000}
              step={50}
              decrement={50}
              increment={50}
              quickValues={[0, 100, 300, 500]}
              onChange={(value) =>
                setSellForm((prev) => ({
                  ...prev,
                  coin_price: value,
                }))
              }
            />

            <PricePicker
              label="Gem Price"
              value={sellForm.gem_price}
              min={0}
              max={500}
              step={5}
              decrement={5}
              increment={5}
              quickValues={[0, 10, 50, 100]}
              onChange={(value) =>
                setSellForm((prev) => ({
                  ...prev,
                  gem_price: value,
                }))
              }
            />
          </div>

          <div className="flex flex-wrap gap-4">
            {sellTarget?.type === "item" && (
              <label className="flex items-center gap-2 font-bold">
                <input
                  type="checkbox"
                  checked={sellForm.is_purchasable}
                  onChange={(event) =>
                    setSellForm((prev) => ({
                      ...prev,
                      is_purchasable: event.target.checked,
                    }))
                  }
                />
                Purchasable
              </label>
            )}

            <label className="flex items-center gap-2 font-bold">
              <input
                type="checkbox"
                checked={sellForm.is_active}
                onChange={(event) =>
                  setSellForm((prev) => ({
                    ...prev,
                    is_active: event.target.checked,
                  }))
                }
              />
              Active
            </label>
          </div>

          <ModalActions
            error={formError}
            isSubmitting={isSubmitting}
            submitLabel="Save Selling Settings"
            onCancel={closeModal}
            onSubmit={submitSellSettings}
          />
        </ModalShell>
      )}

      {modalType === "create_trade" && (
        <ModalShell title="Create Coin/Gem Trade" onClose={closeModal}>
          <Field label="Trade Name">
            <Input
              value={tradeForm.name}
              onChange={(event) =>
                setTradeForm((prev) => ({ ...prev, name: event.target.value }))
              }
            />
          </Field>

          <div className="grid md:grid-cols-2 gap-4">
            <Field label="From Currency">
              <select
                value={tradeForm.from_currency}
                onChange={(event) =>
                  setTradeForm((prev) => ({
                    ...prev,
                    from_currency: event.target.value as "coins" | "gems",
                    to_currency:
                      event.target.value === "coins" ? "gems" : "coins",
                  }))
                }
                className="h-10 w-full rounded-md border-2 border-border bg-background px-3"
              >
                <option value="coins">Coins</option>
                <option value="gems">Gems</option>
              </select>
            </Field>

            <Field label="From Amount">
              <Input
                type="number"
                min={1}
                value={tradeForm.from_amount}
                onChange={(event) =>
                  setTradeForm((prev) => ({
                    ...prev,
                    from_amount: Number(event.target.value),
                  }))
                }
              />
            </Field>

            <Field label="To Currency">
              <select
                value={tradeForm.to_currency}
                onChange={(event) =>
                  setTradeForm((prev) => ({
                    ...prev,
                    to_currency: event.target.value as "coins" | "gems",
                  }))
                }
                className="h-10 w-full rounded-md border-2 border-border bg-background px-3"
              >
                <option value="coins">Coins</option>
                <option value="gems">Gems</option>
              </select>
            </Field>

            <Field label="To Amount">
              <Input
                type="number"
                min={1}
                value={tradeForm.to_amount}
                onChange={(event) =>
                  setTradeForm((prev) => ({
                    ...prev,
                    to_amount: Number(event.target.value),
                  }))
                }
              />
            </Field>
          </div>

          <Field label="Description">
            <Textarea
              value={tradeForm.description || ""}
              onChange={(event) =>
                setTradeForm((prev) => ({
                  ...prev,
                  description: event.target.value,
                }))
              }
            />
          </Field>

          <label className="flex items-center gap-2 font-bold">
            <input
              type="checkbox"
              checked={tradeForm.is_active}
              onChange={(event) =>
                setTradeForm((prev) => ({
                  ...prev,
                  is_active: event.target.checked,
                }))
              }
            />
            Active
          </label>

          <ModalActions
            error={formError}
            isSubmitting={isSubmitting}
            submitLabel="Create Trade"
            onCancel={closeModal}
            onSubmit={submitCreateTrade}
          />
        </ModalShell>
      )}

      {deleteTarget && (
        <ModalShell title="Delete Store Record" onClose={closeDeleteModal}>
          <div className="rounded-xl border-2 border-destructive bg-destructive/10 p-4">
            <p className="font-bold text-destructive">
              Are you sure you want to delete this?
            </p>

            <p className="mt-2 text-sm font-medium text-muted-foreground">
              {deleteTarget.type === "item"
                ? deleteTarget.item.name
                : deleteTarget.bundle.name}
            </p>

            <p className="mt-2 text-xs font-bold text-muted-foreground">
              Sold items and sold bundles cannot be deleted. They stay in sold
              history.
            </p>
          </div>

          <ModalActions
            error={formError}
            isSubmitting={isSubmitting}
            submitLabel="Delete"
            onCancel={closeDeleteModal}
            onSubmit={submitDelete}
          />
        </ModalShell>
      )}
            {deleteTarget && (
        <ModalShell title="Delete Store Record" onClose={closeDeleteModal}>
          <div className="rounded-xl border-2 border-destructive bg-destructive/10 p-4">
            <p className="font-bold text-destructive">
              Are you sure you want to delete this?
            </p>

            <p className="mt-2 text-sm font-medium text-muted-foreground">
              {deleteTarget.type === "item"
                ? deleteTarget.item.name
                : deleteTarget.bundle.name}
            </p>

            <p className="mt-2 text-xs font-bold text-muted-foreground">
              Sold items and sold bundles cannot be deleted. They stay in sold
              history.
            </p>
          </div>

          <ModalActions
            error={formError}
            isSubmitting={isSubmitting}
            submitLabel="Delete"
            onCancel={closeDeleteModal}
            onSubmit={submitDelete}
          />
        </ModalShell>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card className="border-2 border-border [box-shadow:var(--shadow-brutal-sm)]">
      <CardContent className="p-4">
        <p className="text-xs font-black uppercase text-muted-foreground">
          {label}
        </p>
        <p className="font-display text-3xl font-black">{value}</p>
      </CardContent>
    </Card>
  );
}

function CurrencyTradeRow({ trade }: { trade: AdminCurrencyTrade }) {
  return (
    <div className="rounded-xl border-2 border-border bg-secondary p-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-bold">{trade.name}</p>
          <p className="text-xs text-muted-foreground font-medium">
            {trade.from_amount} {trade.from_currency} → {trade.to_amount}{" "}
            {trade.to_currency}
          </p>
        </div>

        <Badge variant={isActive(trade.is_active) ? "default" : "outline"}>
          {isActive(trade.is_active) ? "Active" : "Inactive"}
        </Badge>
      </div>
    </div>
  );
}

function StoreItemMiniCard({
  item,
  mode,
  onSell,
  onDelete,
}: {
  item: AdminStoreItem;
  mode: "draft" | "selling" | "sold";
  onSell?: () => void;
  onDelete?: () => void;
}) {
  return (
    <Card className="border-2 border-border bg-secondary">
      <CardContent className="p-3">
        <div className="flex gap-3">
          {item.image_url ? (
            <img
              src={item.image_url}
              alt={item.name}
              className="h-14 w-14 rounded-xl border-2 border-border object-cover bg-background"
            />
          ) : (
            <div className="h-14 w-14 rounded-xl border-2 border-border bg-background flex items-center justify-center">
              <Package className="h-5 w-5 text-muted-foreground" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="font-bold truncate">{item.name}</p>
            <p className="text-xs text-muted-foreground font-medium">
              {formatItemType(item.item_type)}
            </p>

            <div className="mt-2 flex flex-wrap gap-1">
              <Badge variant="outline">{item.coin_price} coins</Badge>
              <Badge variant="outline">{item.gem_price} gems</Badge>
              {mode === "draft" && <Badge variant="outline">Not Selling</Badge>}
              {mode === "selling" && (
                <Badge className="bg-success text-white">Selling</Badge>
              )}
              {mode === "sold" && (
                <Badge className="bg-muted text-foreground">Sold</Badge>
              )}
            </div>

            {item.duration_minutes && (
              <p className="mt-1 text-xs font-bold text-muted-foreground">
                {formatDuration(item.duration_minutes)}
              </p>
            )}
          </div>
        </div>

        {mode === "draft" && (
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button type="button" size="sm" variant="gradient" onClick={onSell}>
              Sell / Set Price
            </Button>

            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={onDelete}
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Delete
            </Button>
          </div>
        )}

        {mode === "selling" && (
          <Button
            type="button"
            size="sm"
            variant="destructive"
            className="mt-3 w-full"
            onClick={onDelete}
          >
            <Trash2 className="h-4 w-4 mr-1" />
            Delete
          </Button>
        )}

        {mode === "sold" && (
          <p className="mt-3 text-xs font-bold text-muted-foreground">
            Sold item is locked and kept in sold history.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function StoreBundleMiniCard({
  bundle,
  mode,
  onSell,
  onDelete,
}: {
  bundle: AdminStoreBundle;
  mode: "draft" | "selling" | "sold";
  onSell?: () => void;
  onDelete?: () => void;
}) {
  return (
    <Card className="border-2 border-border bg-secondary">
      <CardContent className="p-3">
        <div className="flex gap-3">
          {bundle.image_url ? (
            <img
              src={bundle.image_url}
              alt={bundle.name}
              className="h-14 w-14 rounded-xl border-2 border-border object-cover bg-background"
            />
          ) : (
            <div className="h-14 w-14 rounded-xl border-2 border-border bg-background flex items-center justify-center">
              <Package className="h-5 w-5 text-muted-foreground" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="font-bold truncate">{bundle.name}</p>
            <p className="text-xs text-muted-foreground font-medium">
              {bundle.items.length} bundled item(s)
            </p>

            <div className="mt-2 flex flex-wrap gap-1">
              <Badge variant="outline">{bundle.coin_price} coins</Badge>
              <Badge variant="outline">{bundle.gem_price} gems</Badge>
              {mode === "draft" && <Badge variant="outline">Not Selling</Badge>}
              {mode === "selling" && (
                <Badge className="bg-success text-white">Selling</Badge>
              )}
              {mode === "sold" && (
                <Badge className="bg-muted text-foreground">Sold</Badge>
              )}
            </div>
          </div>
        </div>

        {mode === "draft" && (
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button type="button" size="sm" variant="gradient" onClick={onSell}>
              Sell / Set Price
            </Button>

            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={onDelete}
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Delete
            </Button>
          </div>
        )}

        {mode === "selling" && (
          <Button
            type="button"
            size="sm"
            variant="destructive"
            className="mt-3 w-full"
            onClick={onDelete}
          >
            <Trash2 className="h-4 w-4 mr-1" />
            Delete
          </Button>
        )}

        {mode === "sold" && (
          <p className="mt-3 text-xs font-bold text-muted-foreground">
            Sold bundle is locked and kept in sold history.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function SoldHistoryRow({ history }: { history: AdminSoldHistory }) {
  return (
    <div className="rounded-xl border-2 border-border bg-secondary p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-bold">{history.item_name}</p>
          <p className="text-xs text-muted-foreground font-medium">
            Bought by {history.buyer_name} ({history.buyer_email})
          </p>
          <p className="text-xs text-muted-foreground font-medium">
            {formatDateTime(history.purchased_at)}
          </p>
        </div>

        <Badge variant="outline">{history.purchasable_type}</Badge>
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        <Badge variant="outline">{history.coin_price} coins</Badge>
        <Badge variant="outline">{history.gem_price} gems</Badge>
        <Badge variant="outline">Qty {history.quantity}</Badge>
      </div>
    </div>
  );
}

function PricePicker({
  label,
  value,
  min,
  max,
  step,
  decrement,
  increment,
  quickValues,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  decrement: number;
  increment: number;
  quickValues: number[];
  onChange: (value: number) => void;
}) {
  function clamp(nextValue: number) {
    return Math.max(min, Math.min(max, nextValue));
  }

  return (
    <Field label={label}>
      <div className="space-y-3 rounded-xl border-2 border-border bg-secondary p-3">
        <div className="flex items-center justify-between gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onChange(clamp(Number(value) - decrement))}
          >
            -{decrement}
          </Button>

          <div className="min-w-24 rounded-lg border-2 border-border bg-background px-4 py-2 text-center font-black">
            {value}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onChange(clamp(Number(value) + increment))}
          >
            +{increment}
          </Button>
        </div>

        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
          className="w-full"
        />

        <div className="grid grid-cols-4 gap-2">
          {quickValues.map((price) => (
            <Button
              key={price}
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onChange(price)}
            >
              {price}
            </Button>
          ))}
        </div>
      </div>
    </Field>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function ModalShell({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <Card className="max-h-[90vh] w-full max-w-4xl overflow-y-auto border-2 border-border bg-card [box-shadow:var(--shadow-brutal)]">
        <CardHeader className="p-4 pb-2">
          <div className="flex items-center justify-between gap-3">
            <CardTitle>{title}</CardTitle>

            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 p-4 pt-2">{children}</CardContent>
      </Card>
    </div>
  );
}

function ImageInput({
  value,
  onUrlChange,
  onFileChange,
}: {
  value: string;
  onUrlChange: (value: string) => void;
  onFileChange: (file: File) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          value={value}
          onChange={(event) => onUrlChange(event.target.value)}
          placeholder="Paste image URL or upload image"
        />

        <label className="inline-flex h-10 cursor-pointer items-center justify-center rounded-md border-2 border-border bg-background px-3 font-bold hover:bg-secondary">
          <Upload className="h-4 w-4" />
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];

              if (file) {
                onFileChange(file);
              }
            }}
          />
        </label>
      </div>

      {value && (
        <img
          src={value}
          alt="Preview"
          className="h-20 w-20 rounded-xl border-2 border-border object-cover"
        />
      )}
    </div>
  );
}

function ModalActions({
  error,
  isSubmitting,
  submitLabel,
  onCancel,
  onSubmit,
}: {
  error: string;
  isSubmitting: boolean;
  submitLabel: string;
  onCancel: () => void;
  onSubmit: () => void;
}) {
  return (
    <>
      {error && (
        <div className="rounded-xl border-2 border-destructive bg-destructive/10 p-3">
          <p className="text-sm font-bold text-destructive">{error}</p>
        </div>
      )}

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
          variant={submitLabel === "Delete" ? "destructive" : "gradient"}
          onClick={onSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Processing..." : submitLabel}
        </Button>

      </div>
    </>
  );
}