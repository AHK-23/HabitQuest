import { useEffect, useState } from "react";
import {
  ArrowRightLeft,
  Building2,
  Coins,
  Gem,
  Gift,
  Globe,
  Handshake,
  Mail,
  Package,
  Phone,
  RefreshCcw,
  Send,
  ShoppingCart,
  UserRound,
} from "lucide-react";

import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import {
  buyStoreBundle,
  buyStoreItem,
  getStore,
  tradeStoreCurrency,
} from "@/api/storeApi";

import { submitPartnershipRequest } from "@/api/partnerApi";
import { resolveImageUrl } from "@/lib/imageUrl";

import type { AuthUser } from "@/types";
import type {
  StoreBundle,
  StoreCurrencyTrade,
  StoreInventoryItem,
  StoreResponse,
} from "@/types/gamification";

type StoreAction =
  | { type: "item"; item: StoreInventoryItem }
  | { type: "bundle"; bundle: StoreBundle }
  | { type: "trade"; trade: StoreCurrencyTrade }
  | null;

type PartnerForm = {
  company_name: string;
  contact_name: string;
  email: string;
  phone: string;
  website_url: string;
  partner_type: "gym" | "course" | "company" | "other";
  message: string;
};

const initialPartnerForm: PartnerForm = {
  company_name: "",
  contact_name: "",
  email: "",
  phone: "",
  website_url: "",
  partner_type: "other",
  message: "",
};

function formatDuration(minutes?: number | null) {
  if (!minutes) return null;

  const days = Math.round(minutes / 1440);

  if (days <= 0) return `${minutes} min`;

  return `${days} day${days > 1 ? "s" : ""}`;
}

function getItemLabel(item: StoreInventoryItem) {
  if (item.item_type === "xp_booster") {
    return `${item.effect_value ?? 1}x XP Booster`;
  }

  if (item.item_type === "streak_restore") {
    return "Streak Restore";
  }

  if (item.item_type === "profile_frame") {
    return "Profile Frame";
  }

  if (item.item_type === "coupon") {
    return "Coupon";
  }

  return "Special Offer";
}

function getStoredUser(): AuthUser | null {
  const storedUser = localStorage.getItem("habitquest_user");

  if (!storedUser) return null;

  try {
    return JSON.parse(storedUser) as AuthUser;
  } catch {
    return null;
  }
}

export default function Store() {
  const authUser = getStoredUser();

  const [storeData, setStoreData] = useState<StoreResponse>({
    items: [],
    bundles: [],
    currency_trades: [],
  });

  const [isLoading, setIsLoading] = useState(true);
  const [storeAction, setStoreAction] = useState<StoreAction>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");

  const [showPartnerModal, setShowPartnerModal] = useState(false);
  const [partnerForm, setPartnerForm] =
    useState<PartnerForm>(initialPartnerForm);
  const [isSubmittingPartner, setIsSubmittingPartner] = useState(false);
  const [partnerMessage, setPartnerMessage] = useState("");
  const [partnerError, setPartnerError] = useState("");

  async function loadStore() {
    setIsLoading(true);

    try {
      const data = await getStore();

      setStoreData({
        items: data.items || [],
        bundles: data.bundles || [],
        currency_trades: data.currency_trades || [],
      });
    } catch (error) {
      console.error("Failed to load store:", error);
      setActionError("Failed to load store.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadStore();
  }, []);

  function closeActionModal() {
    if (isProcessing) return;

    setStoreAction(null);
    setActionMessage("");
    setActionError("");
  }

  async function confirmAction() {
    if (!storeAction) return;

    setIsProcessing(true);
    setActionMessage("");
    setActionError("");

    try {
      if (storeAction.type === "item") {
        const result = await buyStoreItem(storeAction.item.id);
        setActionMessage(result.message || "Item purchased successfully.");
      }

      if (storeAction.type === "bundle") {
        const result = await buyStoreBundle(storeAction.bundle.id);
        setActionMessage(result.message || "Bundle purchased successfully.");
      }

      if (storeAction.type === "trade") {
        const result = await tradeStoreCurrency(storeAction.trade.id);

        setActionMessage(
          `You have received ${result.trade.to_amount} ${result.trade.to_currency}.`
        );
      }

      await loadStore();
    } catch (error: any) {
      console.error("Store action failed:", error);

      setActionError(
        error?.response?.data?.message ||
          error?.response?.data?.errors?.coins?.[0] ||
          error?.response?.data?.errors?.gems?.[0] ||
          "Action failed. Please try again."
      );
    } finally {
      setIsProcessing(false);
    }
  }

  function getActionTitle() {
    if (!storeAction) return "Confirm";

    if (storeAction.type === "item") {
      return "Buy Store Item";
    }

    if (storeAction.type === "bundle") {
      return "Buy Bundle";
    }

    return "Trade Currency";
  }

  function getActionDescription() {
    if (!storeAction) return "";

    if (storeAction.type === "item") {
      return `Buy ${storeAction.item.name} for ${storeAction.item.coin_price} coins and ${storeAction.item.gem_price} gems?`;
    }

    if (storeAction.type === "bundle") {
      return `Buy ${storeAction.bundle.name} for ${storeAction.bundle.coin_price} coins and ${storeAction.bundle.gem_price} gems?`;
    }

    return `Trade ${storeAction.trade.from_amount} ${storeAction.trade.from_currency} for ${storeAction.trade.to_amount} ${storeAction.trade.to_currency}?`;
  }

  function openPartnerModal() {
    setShowPartnerModal(true);
    setPartnerForm(initialPartnerForm);
    setPartnerMessage("");
    setPartnerError("");
  }

  function closePartnerModal() {
    if (isSubmittingPartner) return;

    setShowPartnerModal(false);
    setPartnerForm(initialPartnerForm);
    setPartnerMessage("");
    setPartnerError("");
  }

  async function submitPartnerRequest() {
    setIsSubmittingPartner(true);
    setPartnerMessage("");
    setPartnerError("");

    try {
      const result = await submitPartnershipRequest({
        company_name: partnerForm.company_name.trim(),
        contact_name: partnerForm.contact_name.trim(),
        email: partnerForm.email.trim(),
        phone: partnerForm.phone.trim() || null,
        website_url: partnerForm.website_url.trim() || null,
        partner_type: partnerForm.partner_type,
        message: partnerForm.message.trim(),
      });

      setPartnerMessage(result.message);
      setPartnerForm(initialPartnerForm);
    } catch (error: any) {
      console.error("Partner request failed:", error);

      setPartnerError(
        error?.response?.data?.message ||
          error?.response?.data?.errors?.company_name?.[0] ||
          error?.response?.data?.errors?.contact_name?.[0] ||
          error?.response?.data?.errors?.email?.[0] ||
          error?.response?.data?.errors?.website_url?.[0] ||
          error?.response?.data?.errors?.message?.[0] ||
          "Failed to submit partner request."
      );
    } finally {
      setIsSubmittingPartner(false);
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
                Store
              </h1>

              <p className="text-muted-foreground mt-2 font-medium">
                Buy XP boosters, streak restores, profile frames, bundles, and
                currency trades.
              </p>

              {isLoading && (
                <p className="text-sm text-muted-foreground mt-2 font-bold">
                  Loading store...
                </p>
              )}
            </div>

            <Button type="button" variant="outline" onClick={loadStore}>
              <RefreshCcw className="w-4 h-4 mr-1" />
              Refresh
            </Button>
          </div>
        </section>

        <section className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-10">
          <Card className="border-2 border-border [box-shadow:var(--shadow-brutal)]">
            <CardHeader>
              <CardTitle className="font-display text-xl font-bold flex items-center gap-2">
                <ShoppingCart className="w-5 h-5" />
                Store Items
              </CardTitle>
            </CardHeader>

            <CardContent>
              {!isLoading && storeData.items.length === 0 && (
                <p className="text-muted-foreground font-medium">
                  No store items available yet.
                </p>
              )}

              <div className="space-y-4 max-h-[720px] overflow-y-auto pr-2">
                {storeData.items.map((item) => {
                  const imageUrl = resolveImageUrl(item.image_url);

                  return (
                    <Card
                      key={item.id}
                      className="border-2 border-border bg-secondary"
                    >
                      <CardContent className="p-4 space-y-3">
                        <div className="flex gap-3">
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={item.name}
                              className="h-16 w-16 shrink-0 rounded-xl border-2 border-border object-cover bg-background"
                            />
                          ) : (
                            <div className="h-16 w-16 shrink-0 rounded-xl border-2 border-border bg-background flex items-center justify-center">
                              <Package className="w-6 h-6 text-muted-foreground" />
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <p className="font-bold truncate">{item.name}</p>
                            <Badge variant="outline" className="mt-1">
                              {getItemLabel(item)}
                            </Badge>

                            <p className="text-xs text-muted-foreground font-medium mt-2 line-clamp-2">
                              {item.description || "No description."}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <Badge className="gap-1">
                            <Coins className="w-3.5 h-3.5" />
                            {item.coin_price}
                          </Badge>

                          <Badge className="gap-1">
                            <Gem className="w-3.5 h-3.5" />
                            {item.gem_price}
                          </Badge>

                          {formatDuration(item.duration_minutes) && (
                            <Badge variant="outline">
                              {formatDuration(item.duration_minutes)}
                            </Badge>
                          )}
                        </div>

                        <Button
                          type="button"
                          variant="gradient"
                          className="w-full"
                          onClick={() => setStoreAction({ type: "item", item })}
                        >
                          Buy Item
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-border [box-shadow:var(--shadow-brutal)]">
            <CardHeader>
              <CardTitle className="font-display text-xl font-bold flex items-center gap-2">
                <Gift className="w-5 h-5" />
                Bundles
              </CardTitle>
            </CardHeader>

            <CardContent>
              {!isLoading && storeData.bundles.length === 0 && (
                <p className="text-muted-foreground font-medium">
                  No bundles available yet.
                </p>
              )}

              <div className="space-y-4 max-h-[720px] overflow-y-auto pr-2">
                {storeData.bundles.map((bundle) => {
                  const imageUrl = resolveImageUrl(bundle.image_url);

                  return (
                    <Card
                      key={bundle.id}
                      className="border-2 border-border bg-secondary"
                    >
                      <CardContent className="p-4 space-y-3">
                        <div className="flex gap-3">
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={bundle.name}
                              className="h-16 w-16 shrink-0 rounded-xl border-2 border-border object-cover bg-background"
                            />
                          ) : (
                            <div className="h-16 w-16 shrink-0 rounded-xl border-2 border-border bg-background flex items-center justify-center">
                              <Package className="w-6 h-6 text-muted-foreground" />
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <p className="font-bold truncate">
                              {bundle.name}
                            </p>

                            <Badge variant="outline" className="mt-1">
                              Bundle
                            </Badge>

                            <p className="text-xs text-muted-foreground font-medium mt-2 line-clamp-2">
                              {bundle.description || "No description."}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-1">
                          {bundle.items?.slice(0, 3).map((bundleItem) => (
                            <p
                              key={`${bundle.id}-${bundleItem.inventory_item_id}`}
                              className="text-xs font-bold text-muted-foreground"
                            >
                              {bundleItem.quantity}x {bundleItem.name}
                            </p>
                          ))}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <Badge className="gap-1">
                            <Coins className="w-3.5 h-3.5" />
                            {bundle.coin_price}
                          </Badge>

                          <Badge className="gap-1">
                            <Gem className="w-3.5 h-3.5" />
                            {bundle.gem_price}
                          </Badge>
                        </div>

                        <Button
                          type="button"
                          variant="gradient"
                          className="w-full"
                          onClick={() =>
                            setStoreAction({ type: "bundle", bundle })
                          }
                        >
                          Buy Bundle
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-border [box-shadow:var(--shadow-brutal)]">
            <CardHeader>
              <CardTitle className="font-display text-xl font-bold flex items-center gap-2">
                <ArrowRightLeft className="w-5 h-5" />
                Coin / Gem Trading
              </CardTitle>
            </CardHeader>

            <CardContent>
              {!isLoading && (storeData.currency_trades || []).length === 0 && (
                <p className="text-muted-foreground font-medium">
                  No currency trades available yet.
                </p>
              )}

              <div className="space-y-4 max-h-[720px] overflow-y-auto pr-2">
                {(storeData.currency_trades || []).map((trade) => (
                  <Card
                    key={trade.id}
                    className="border-2 border-border bg-secondary"
                  >
                    <CardContent className="p-4 space-y-3">
                      <p className="font-bold">{trade.name}</p>

                      <p className="text-xs text-muted-foreground font-medium line-clamp-2">
                        {trade.description || "Exchange your store currency."}
                      </p>

                      <div className="flex items-center justify-center gap-2 rounded-xl border-2 border-border bg-background p-3">
                        <Badge className="gap-1">
                          {trade.from_currency === "coins" ? (
                            <Coins className="w-3.5 h-3.5" />
                          ) : (
                            <Gem className="w-3.5 h-3.5" />
                          )}
                          {trade.from_amount} {trade.from_currency}
                        </Badge>

                        <ArrowRightLeft className="w-4 h-4 text-primary" />

                        <Badge className="gap-1">
                          {trade.to_currency === "coins" ? (
                            <Coins className="w-3.5 h-3.5" />
                          ) : (
                            <Gem className="w-3.5 h-3.5" />
                          )}
                          {trade.to_amount} {trade.to_currency}
                        </Badge>
                      </div>

                      <Button
                        type="button"
                        variant="gradient"
                        className="w-full"
                        onClick={() => {
                          setActionMessage("");
                          setActionError("");
                          setStoreAction({ type: "trade", trade });
                        }}
                      >
                        Trade
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="mb-8">
          <Card className="border-2 border-primary bg-primary/10 [box-shadow:var(--shadow-brutal)]">
            <CardContent className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <p className="font-display text-2xl font-bold flex items-center gap-2">
                  <Handshake className="w-6 h-6 text-primary" />
                  Become a HabitQuest Partner
                </p>

                <p className="text-sm text-muted-foreground font-medium mt-2 max-w-2xl">
                  Gyms, course providers, companies, and other organizations can
                  apply to partner with HabitQuest. Submit your contact details
                  and our team will review your request.
                </p>
              </div>

              <Button
                type="button"
                variant="gradient"
                className="gap-2"
                onClick={openPartnerModal}
              >
                <Send className="w-4 h-4" />
                Apply Partner
              </Button>
            </CardContent>
          </Card>
        </section>
      </main>

      {storeAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <Card className="w-full max-w-md border-2 border-border bg-card [box-shadow:var(--shadow-brutal)]">
            <CardHeader>
              <CardTitle>{getActionTitle()}</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <p className="font-medium text-muted-foreground">
                {getActionDescription()}
              </p>

              {actionMessage && (
                <div className="rounded-xl border-2 border-success bg-success/10 p-3">
                  <p className="text-sm font-bold text-success">
                    {actionMessage}
                  </p>
                </div>
              )}

              {actionError && (
                <div className="rounded-xl border-2 border-destructive bg-destructive/10 p-3">
                  <p className="text-sm font-bold text-destructive">
                    {actionError}
                  </p>
                </div>
              )}

              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeActionModal}
                  disabled={isProcessing}
                >
                  {actionMessage ? "Close" : "Cancel"}
                </Button>

                {!actionMessage && (
                  <Button
                    type="button"
                    variant="gradient"
                    onClick={confirmAction}
                    disabled={isProcessing}
                  >
                    {isProcessing ? "Processing..." : "Confirm"}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {showPartnerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <Card className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border-2 border-border bg-card [box-shadow:var(--shadow-brutal)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Handshake className="w-5 h-5 text-primary" />
                Apply to Become a Partner
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Building2 className="w-4 h-4" />
                    Company Name
                  </Label>
                  <Input
                    value={partnerForm.company_name}
                    onChange={(event) =>
                      setPartnerForm({
                        ...partnerForm,
                        company_name: event.target.value,
                      })
                    }
                    placeholder="Example Fitness Club"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <UserRound className="w-4 h-4" />
                    Contact Person
                  </Label>
                  <Input
                    value={partnerForm.contact_name}
                    onChange={(event) =>
                      setPartnerForm({
                        ...partnerForm,
                        contact_name: event.target.value,
                      })
                    }
                    placeholder="Contact person's name"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Email
                  </Label>
                  <Input
                    type="email"
                    value={partnerForm.email}
                    onChange={(event) =>
                      setPartnerForm({
                        ...partnerForm,
                        email: event.target.value,
                      })
                    }
                    placeholder="partner@example.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    Phone
                  </Label>
                  <Input
                    value={partnerForm.phone}
                    onChange={(event) =>
                      setPartnerForm({
                        ...partnerForm,
                        phone: event.target.value,
                      })
                    }
                    placeholder="+65 1234 5678"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Globe className="w-4 h-4" />
                    Website URL
                  </Label>
                  <Input
                    value={partnerForm.website_url}
                    onChange={(event) =>
                      setPartnerForm({
                        ...partnerForm,
                        website_url: event.target.value,
                      })
                    }
                    placeholder="https://example.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Partner Type</Label>
                  <select
                    value={partnerForm.partner_type}
                    onChange={(event) =>
                      setPartnerForm({
                        ...partnerForm,
                        partner_type: event.target.value as PartnerForm["partner_type"],
                      })
                    }
                    className="h-10 w-full rounded-md border-2 border-border bg-background px-3 font-bold"
                  >
                    <option value="gym">Gym</option>
                    <option value="course">Course Provider</option>
                    <option value="company">Company</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Partnership Message</Label>
                <Textarea
                  value={partnerForm.message}
                  onChange={(event) =>
                    setPartnerForm({
                      ...partnerForm,
                      message: event.target.value,
                    })
                  }
                  placeholder="Tell us why you want to partner with HabitQuest..."
                  className="min-h-28"
                />
              </div>

              {partnerMessage && (
                <div className="rounded-xl border-2 border-success bg-success/10 p-3">
                  <p className="text-sm font-bold text-success">
                    {partnerMessage}
                  </p>
                </div>
              )}

              {partnerError && (
                <div className="rounded-xl border-2 border-destructive bg-destructive/10 p-3">
                  <p className="text-sm font-bold text-destructive">
                    {partnerError}
                  </p>
                </div>
              )}

              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={closePartnerModal}
                  disabled={isSubmittingPartner}
                >
                  {partnerMessage ? "Close" : "Cancel"}
                </Button>

                {!partnerMessage && (
                  <Button
                    type="button"
                    variant="gradient"
                    onClick={submitPartnerRequest}
                    disabled={isSubmittingPartner}
                  >
                    {isSubmittingPartner ? "Submitting..." : "Submit Request"}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}