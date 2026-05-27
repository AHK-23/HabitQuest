import { useEffect, useState, type ReactNode } from "react";
import {
  Award,
  BadgeCheck,
  Coins,
  Gem,
  Gift,
  ImagePlus,
  Loader2,
  Plus,
  RefreshCcw,
  Sparkles,
  Trophy,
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
  createAdminBadge,
  createAdminMilestone,
  getAdminGamificationManagement,
  uploadAdminGamificationImage,
  type AdminBadge,
  type AdminGamificationManagementResponse,
  type AdminMilestone,
  type BadgeType,
  type CreateAdminBadgeRequest,
  type CreateAdminMilestoneRequest,
  type GamificationRewardPayload,
  type GamificationRewardType,
} from "@/api/adminGamificationManagementApi";

type ModalType = "create_badge" | "create_milestone" | null;

const badgeTypes: BadgeType[] = [
  "login_streak",
  "habit_completion",
  "level_milestone",
  "challenge_completion",
];

const rewardTypes: Array<GamificationRewardType | ""> = [
  "",
  "coins",
  "gems",
  "xp_booster",
  "streak_restore",
  "coupon",
];

function formatLabel(value: string) {
  return value.replace(/_/g, " ");
}

function isActive(value: boolean | number | undefined) {
  return value === true || value === 1;
}

function formatDate(value?: string) {
  if (!value) return "N/A";

  return new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getBadgeAmountLabel(type: BadgeType) {
  if (type === "login_streak") return "Login Streak Amount Needed";
  if (type === "habit_completion") return "Habit Completion Amount Needed";
  if (type === "level_milestone") return "Level Required";
  if (type === "challenge_completion") return "Challenge Completion Amount Needed";
  return "Amount Needed";
}

function getBadgeExample(type: BadgeType) {
  if (type === "login_streak") return "Example: user with 200 login streak gets this badge.";
  if (type === "habit_completion") return "Example: user with 300 completed habits gets this badge.";
  if (type === "level_milestone") return "Example: level 150 user can claim this badge.";
  if (type === "challenge_completion") return "Example: user with 10 completed challenges gets this badge.";
  return "";
}

function createEmptyReward(): GamificationRewardPayload {
  return {
    reward_type: "",
    amount: null,
    booster_multiplier: 2,
    booster_duration_days: 1,
    coupon_name: "",
    coupon_description: "",
    coupon_image_url: "",
  };
}

function sanitizeReward(reward: GamificationRewardPayload): GamificationRewardPayload | null {
  if (!reward.reward_type) return null;

  if (reward.reward_type === "coins" || reward.reward_type === "gems") {
    return {
      reward_type: reward.reward_type,
      amount: Number(reward.amount || 1),
    };
  }

  if (reward.reward_type === "xp_booster") {
    return {
      reward_type: "xp_booster",
      booster_multiplier: Number(reward.booster_multiplier || 2),
      booster_duration_days: Number(reward.booster_duration_days || 1),
    };
  }

  if (reward.reward_type === "streak_restore") {
    return {
      reward_type: "streak_restore",
      amount: Number(reward.amount || 1),
    };
  }

  if (reward.reward_type === "coupon") {
    return {
      reward_type: "coupon",
      coupon_name: reward.coupon_name || "Coupon",
      coupon_description: reward.coupon_description || null,
      coupon_image_url: reward.coupon_image_url || null,
    };
  }

  return null;
}

function rewardSummary(reward: {
  reward_type: string;
  reward_value?: number | null;
  amount?: number | null;
  quantity?: number | null;
  booster_multiplier?: number | string | null;
  booster_duration_days?: number | null;
  reward_name?: string | null;
  coupon_name?: string | null;
}) {
  if (reward.reward_type === "coins") {
    return `${reward.reward_value || reward.amount || 0} coins`;
  }

  if (reward.reward_type === "gems") {
    return `${reward.reward_value || reward.amount || 0} gems`;
  }

  if (reward.reward_type === "xp_booster") {
    return `${reward.booster_multiplier || "?"}x XP booster for ${
      reward.booster_duration_days || "?"
    } day(s)`;
  }

  if (reward.reward_type === "streak_restore") {
    return `${reward.quantity || reward.amount || 1} streak restore`;
  }

  if (reward.reward_type === "coupon") {
    return reward.coupon_name || reward.reward_name || "Coupon";
  }

  return reward.reward_name || formatLabel(reward.reward_type);
}

export default function AdminGamificationManagement() {
  const [data, setData] =
    useState<AdminGamificationManagementResponse | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [modalType, setModalType] = useState<ModalType>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [badgeForm, setBadgeForm] = useState<CreateAdminBadgeRequest>({
    name: "",
    description: "",
    icon_url: "",
    badge_type: "habit_completion",
    required_amount: 100,
    is_active: true,
    is_backward_claimable: true,
    reward: null,
  });

  const [badgeReward, setBadgeReward] =
    useState<GamificationRewardPayload>(createEmptyReward());

  const [milestoneForm, setMilestoneForm] =
    useState<CreateAdminMilestoneRequest>({
      level_required: 100,
      is_backward_claimable: true,
      is_active: true,
      rewards: [
        {
          reward_type: "coins",
          amount: 150,
        },
      ],
    });

  async function loadGamification() {
    setIsLoading(true);

    try {
      const response = await getAdminGamificationManagement();
      setData(response);
    } catch (error) {
      console.error("Failed to load gamification management:", error);
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadGamification();
  }, []);

  function closeModal() {
    if (isSubmitting) return;

    setModalType(null);
    setFormError("");
  }

  function openBadgeModal() {
    setBadgeForm({
      name: "",
      description: "",
      icon_url: "",
      badge_type: "habit_completion",
      required_amount: 100,
      is_active: true,
      is_backward_claimable: true,
      reward: null,
    });

    setBadgeReward(createEmptyReward());
    setFormError("");
    setModalType("create_badge");
  }

  function openMilestoneModal() {
    setMilestoneForm({
      level_required: 100,
      is_backward_claimable: true,
      is_active: true,
      rewards: [
        {
          reward_type: "coins",
          amount: 150,
        },
      ],
    });

    setFormError("");
    setModalType("create_milestone");
  }

  async function uploadBadgeImage(file: File) {
    try {
      const result = await uploadAdminGamificationImage(file, "badges");

      setBadgeForm((prev) => ({
        ...prev,
        icon_url: result.image_url,
      }));
    } catch (error: any) {
      console.error("Badge image upload failed:", error);
      setFormError(
        error?.response?.data?.message ||
          "Image upload failed. Please try again."
      );
    }
  }

  async function uploadCouponImage(
    file: File,
    target: "badge_reward" | "milestone_reward",
    rewardIndex?: number
  ) {
    try {
      const result = await uploadAdminGamificationImage(file, "coupons");

      if (target === "badge_reward") {
        setBadgeReward((prev) => ({
          ...prev,
          coupon_image_url: result.image_url,
        }));
      }

      if (target === "milestone_reward" && rewardIndex !== undefined) {
        setMilestoneForm((prev) => ({
          ...prev,
          rewards: prev.rewards.map((reward, index) =>
            index === rewardIndex
              ? {
                  ...reward,
                  coupon_image_url: result.image_url,
                }
              : reward
          ),
        }));
      }
    } catch (error: any) {
      console.error("Coupon image upload failed:", error);
      setFormError(
        error?.response?.data?.message ||
          "Coupon image upload failed. Please try again."
      );
    }
  }

  async function submitBadge() {
    setIsSubmitting(true);
    setFormError("");

    try {
      const reward = sanitizeReward(badgeReward);

      await createAdminBadge({
        ...badgeForm,
        description: badgeForm.description || null,
        icon_url: badgeForm.icon_url || null,
        required_amount: Number(badgeForm.required_amount),
        is_active: true,
        is_backward_claimable: true,
        reward,
      });

      closeModal();
      await loadGamification();
    } catch (error: any) {
      console.error("Create badge failed:", error);
      setFormError(error?.response?.data?.message || "Failed to create badge.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function addMilestoneReward() {
    setMilestoneForm((prev) => ({
      ...prev,
      rewards: [...prev.rewards, createEmptyReward()],
    }));
  }

  function updateMilestoneReward(
    index: number,
    updates: Partial<GamificationRewardPayload>
  ) {
    setMilestoneForm((prev) => ({
      ...prev,
      rewards: prev.rewards.map((reward, rewardIndex) =>
        rewardIndex === index ? { ...reward, ...updates } : reward
      ),
    }));
  }

  function removeMilestoneReward(index: number) {
    setMilestoneForm((prev) => ({
      ...prev,
      rewards: prev.rewards.filter((_, rewardIndex) => rewardIndex !== index),
    }));
  }

  async function submitMilestone() {
    setIsSubmitting(true);
    setFormError("");

    try {
      const rewards = milestoneForm.rewards
        .map((reward) => sanitizeReward(reward))
        .filter(Boolean) as GamificationRewardPayload[];

      if (rewards.length === 0) {
        setFormError("Please add at least one reward.");
        setIsSubmitting(false);
        return;
      }

      await createAdminMilestone({
        level_required: Number(milestoneForm.level_required),
        is_active: true,
        is_backward_claimable: true,
        rewards,
      });

      closeModal();
      await loadGamification();
    } catch (error: any) {
      console.error("Create milestone failed:", error);
      setFormError(
        error?.response?.data?.message || "Failed to create milestone reward."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const badges = data?.badges || [];
  const milestones = data?.milestones || [];

  return (
    <div className="min-h-screen bg-background">
      <AdminHeader />

      <main className="container px-4 py-8">
        <section className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-black flex items-center gap-2">
                <Sparkles className="h-8 w-8 text-primary" />
                Gamification Management
              </h1>

              <p className="text-muted-foreground mt-2 font-medium">
                Create backward-claimable badges and level milestone rewards.
              </p>

              {isLoading && (
                <p className="mt-2 flex items-center gap-2 text-sm font-bold text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading gamification data...
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={loadGamification}>
                <RefreshCcw className="h-4 w-4 mr-1" />
                Refresh
              </Button>

              <Button type="button" variant="gradient" onClick={openBadgeModal}>
                <BadgeCheck className="h-4 w-4 mr-1" />
                Create Badge
              </Button>

              <Button
                type="button"
                variant="gradient"
                onClick={openMilestoneModal}
              >
                <Trophy className="h-4 w-4 mr-1" />
                Create Milestone Reward
              </Button>
            </div>
          </div>
        </section>

        <section className="mb-8 grid md:grid-cols-2 gap-4">
          <StatCard label="Badges" value={badges.length} />
          <StatCard label="Milestone Rewards" value={milestones.length} />
        </section>

        <section className="grid xl:grid-cols-2 gap-6">
          <Card className="border-2 border-border [box-shadow:var(--shadow-brutal)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Created Badges
              </CardTitle>
            </CardHeader>

            <CardContent>
              <div className="space-y-3 max-h-[720px] overflow-y-auto pr-2">
                {badges.map((badge) => (
                  <BadgeCard key={badge.id} badge={badge} />
                ))}

                {badges.length === 0 && (
                  <p className="text-sm font-bold text-muted-foreground">
                    No badges created yet.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-border [box-shadow:var(--shadow-brutal)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gift className="h-5 w-5" />
                Created Milestone Rewards
              </CardTitle>
            </CardHeader>

            <CardContent>
              <div className="space-y-3 max-h-[720px] overflow-y-auto pr-2">
                {milestones.map((milestone) => (
                  <MilestoneCard key={milestone.id} milestone={milestone} />
                ))}

                {milestones.length === 0 && (
                  <p className="text-sm font-bold text-muted-foreground">
                    No milestone rewards created yet.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </section>
      </main>

      {modalType === "create_badge" && (
        <ModalShell title="Create Badge" onClose={closeModal}>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Badge Name">
              <Input
                value={badgeForm.name}
                onChange={(event) =>
                  setBadgeForm((prev) => ({ ...prev, name: event.target.value }))
                }
                placeholder="Example: Level 150 Badge"
              />
            </Field>

            <Field label="Badge Type">
              <select
                value={badgeForm.badge_type}
                onChange={(event) => {
                  const nextType = event.target.value as BadgeType;

                  setBadgeForm((prev) => ({
                    ...prev,
                    badge_type: nextType,
                    required_amount:
                      nextType === "level_milestone"
                        ? 100
                        : nextType === "challenge_completion"
                        ? 10
                        : 100,
                  }));
                }}
                className="h-10 w-full rounded-md border-2 border-border bg-background px-3"
              >
                {badgeTypes.map((type) => (
                  <option key={type} value={type}>
                    {formatLabel(type)}
                  </option>
                ))}
              </select>
            </Field>

            <Field label={getBadgeAmountLabel(badgeForm.badge_type)}>
              <AmountPicker
                value={Number(badgeForm.required_amount || 1)}
                min={1}
                max={badgeForm.badge_type === "level_milestone" ? 500 : 1000}
                step={badgeForm.badge_type === "level_milestone" ? 5 : 10}
                quickValues={
                  badgeForm.badge_type === "level_milestone"
                    ? [50, 100, 150, 200]
                    : [10, 50, 100, 300]
                }
                onChange={(value) =>
                  setBadgeForm((prev) => ({
                    ...prev,
                    required_amount: value,
                  }))
                }
              />

              <p className="text-xs font-bold text-muted-foreground">
                {getBadgeExample(badgeForm.badge_type)}
              </p>
            </Field>

            <Field label="Badge Image URL or Upload">
              <ImageInput
                value={badgeForm.icon_url || ""}
                onUrlChange={(value) =>
                  setBadgeForm((prev) => ({ ...prev, icon_url: value }))
                }
                onFileChange={uploadBadgeImage}
              />
            </Field>
          </div>

          <Field label="Description">
            <Textarea
              value={badgeForm.description || ""}
              onChange={(event) =>
                setBadgeForm((prev) => ({
                  ...prev,
                  description: event.target.value,
                }))
              }
              placeholder="Describe what this badge is awarded for."
            />
          </Field>

          <div className="rounded-xl border-2 border-border bg-secondary p-3">
            <p className="font-bold mb-3">Optional Reward</p>

            <RewardEditor
              reward={badgeReward}
              onChange={setBadgeReward}
              onCouponImageUpload={(file) =>
                uploadCouponImage(file, "badge_reward")
              }
              allowNoReward
            />
          </div>

          <div className="rounded-xl border-2 border-border bg-secondary p-3">
            <p className="font-bold">Backward Claimable</p>
            <p className="text-sm font-medium text-muted-foreground">
              Enabled automatically. Existing users who already meet the
              requirement can claim this badge.
            </p>
          </div>

          <ModalActions
            error={formError}
            isSubmitting={isSubmitting}
            submitLabel="Create Badge"
            onCancel={closeModal}
            onSubmit={submitBadge}
          />
        </ModalShell>
      )}

      {modalType === "create_milestone" && (
        <ModalShell title="Create Level Milestone Reward" onClose={closeModal}>
          <Field label="Level Required">
            <AmountPicker
              value={Number(milestoneForm.level_required || 1)}
              min={1}
              max={500}
              step={5}
              quickValues={[50, 100, 150, 200]}
              onChange={(value) =>
                setMilestoneForm((prev) => ({
                  ...prev,
                  level_required: value,
                }))
              }
            />
          </Field>

          <div className="rounded-xl border-2 border-border bg-secondary p-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-bold">Rewards</p>
                <p className="text-xs font-bold text-muted-foreground">
                  Add coins, gems, XP booster, streak restore, or coupon.
                </p>
              </div>

              <Button type="button" size="sm" onClick={addMilestoneReward}>
                <Plus className="h-4 w-4 mr-1" />
                Add Reward
              </Button>
            </div>

            <div className="mt-3 space-y-3">
              {milestoneForm.rewards.map((reward, index) => (
                <div
                  key={index}
                  className="rounded-xl border-2 border-border bg-background p-3"
                >
                  <RewardEditor
                    reward={reward}
                    onChange={(updates) => updateMilestoneReward(index, updates)}
                    onCouponImageUpload={(file) =>
                      uploadCouponImage(file, "milestone_reward", index)
                    }
                  />

                  {milestoneForm.rewards.length > 1 && (
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      className="mt-3"
                      onClick={() => removeMilestoneReward(index)}
                    >
                      Remove Reward
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border-2 border-border bg-secondary p-3">
            <p className="font-bold">Backward Claimable</p>
            <p className="text-sm font-medium text-muted-foreground">
              Enabled automatically. Example: level 200 user can claim this if
              you create a level 150 milestone reward.
            </p>
          </div>

          <ModalActions
            error={formError}
            isSubmitting={isSubmitting}
            submitLabel="Create Milestone"
            onCancel={closeModal}
            onSubmit={submitMilestone}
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

function BadgeCard({ badge }: { badge: AdminBadge }) {
  return (
    <div className="rounded-xl border-2 border-border bg-secondary p-3">
      <div className="flex gap-3">
        {badge.icon_url ? (
          <img
            src={badge.icon_url}
            alt={badge.name}
            className="h-14 w-14 shrink-0 rounded-xl border-2 border-border bg-background object-cover"
          />
        ) : (
          <div className="h-14 w-14 shrink-0 rounded-xl border-2 border-border bg-background flex items-center justify-center">
            <Award className="h-6 w-6 text-muted-foreground" />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-bold truncate">{badge.name}</p>
            <Badge variant="outline">{formatLabel(badge.badge_type)}</Badge>
            <Badge variant={isActive(badge.is_active) ? "default" : "outline"}>
              {isActive(badge.is_active) ? "Active" : "Inactive"}
            </Badge>
            {isActive(badge.is_backward_claimable) && (
              <Badge variant="outline">Backward Claimable</Badge>
            )}
          </div>

          <p className="text-xs text-muted-foreground font-medium mt-1 line-clamp-2">
            {badge.description || "No description."}
          </p>

          <p className="text-xs font-bold text-muted-foreground mt-2">
            Requirement: {formatLabel(badge.condition_key)} ≥{" "}
            {badge.condition_value}
          </p>

          {(badge.rewards || []).length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {(badge.rewards || []).map((reward) => (
                <Badge key={reward.id} variant="outline" className="bg-background">
                  {rewardSummary(reward)}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MilestoneCard({ milestone }: { milestone: AdminMilestone }) {
  return (
    <div className="rounded-xl border-2 border-border bg-secondary p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-bold">{milestone.name}</p>
          <p className="text-xs text-muted-foreground font-medium">
            Level required: {milestone.requirement_value}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant={isActive(milestone.is_active) ? "default" : "outline"}>
            {isActive(milestone.is_active) ? "Active" : "Inactive"}
          </Badge>

          {isActive(milestone.is_backward_claimable) && (
            <Badge variant="outline">Backward Claimable</Badge>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {milestone.rewards.map((reward) => (
          <Badge key={reward.id} variant="outline" className="bg-background">
            {rewardSummary(reward)}
          </Badge>
        ))}
      </div>

      <p className="text-[11px] text-muted-foreground font-bold mt-3">
        Created {formatDate(milestone.created_at)}
      </p>
    </div>
  );
}

function RewardEditor({
  reward,
  onChange,
  onCouponImageUpload,
  allowNoReward = false,
}: {
  reward: GamificationRewardPayload;
  onChange: (updates: GamificationRewardPayload) => void;
  onCouponImageUpload: (file: File) => void;
  allowNoReward?: boolean;
}) {
  const rewardType = reward.reward_type;

  function update(updates: Partial<GamificationRewardPayload>) {
    onChange({
      ...reward,
      ...updates,
    });
  }

  return (
    <div className="space-y-3">
      <Field label="Reward Type">
        <select
          value={reward.reward_type}
          onChange={(event) => {
            const nextType = event.target.value as GamificationRewardType | "";

            onChange({
              reward_type: nextType,
              amount:
                nextType === "coins" || nextType === "gems"
                  ? 100
                  : nextType === "streak_restore"
                  ? 1
                  : null,
              booster_multiplier: nextType === "xp_booster" ? 2 : null,
              booster_duration_days: nextType === "xp_booster" ? 1 : null,
              coupon_name: nextType === "coupon" ? "" : null,
              coupon_description: nextType === "coupon" ? "" : null,
              coupon_image_url: nextType === "coupon" ? "" : null,
            });
          }}
          className="h-10 w-full rounded-md border-2 border-border bg-background px-3"
        >
          {rewardTypes.map((type) => (
            <option key={type || "none"} value={type}>
              {type === "" && allowNoReward
                ? "No reward"
                : type === ""
                ? "Choose reward"
                : formatLabel(type)}
            </option>
          ))}
        </select>
      </Field>

      {(rewardType === "coins" || rewardType === "gems") && (
        <Field label={`${rewardType === "coins" ? "Coin" : "Gem"} Amount`}>
          <AmountPicker
            value={Number(reward.amount || 1)}
            min={1}
            max={rewardType === "coins" ? 10000 : 1000}
            step={rewardType === "coins" ? 50 : 5}
            quickValues={
              rewardType === "coins" ? [100, 300, 500, 1000] : [10, 50, 100, 200]
            }
            onChange={(value) => update({ amount: value })}
          />
        </Field>
      )}

      {rewardType === "xp_booster" && (
        <div className="grid md:grid-cols-2 gap-3">
          <Field label="XP Boost Amount">
            <select
              value={reward.booster_multiplier || 2}
              onChange={(event) =>
                update({ booster_multiplier: Number(event.target.value) })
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
              value={reward.booster_duration_days || 1}
              onChange={(event) =>
                update({ booster_duration_days: Number(event.target.value) })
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
        </div>
      )}

      {rewardType === "streak_restore" && (
        <Field label="Streak Restore Amount">
          <AmountPicker
            value={Number(reward.amount || 1)}
            min={1}
            max={20}
            step={1}
            quickValues={[1, 2, 3, 5]}
            onChange={(value) => update({ amount: value })}
          />
        </Field>
      )}

      {rewardType === "coupon" && (
        <div className="space-y-3">
          <Field label="Coupon Name">
            <Input
              value={reward.coupon_name || ""}
              onChange={(event) => update({ coupon_name: event.target.value })}
              placeholder="Example: Partner Discount Coupon"
            />
          </Field>

          <Field label="Coupon Description">
            <Textarea
              value={reward.coupon_description || ""}
              onChange={(event) =>
                update({ coupon_description: event.target.value })
              }
              placeholder="Describe the coupon reward."
            />
          </Field>

          <Field label="Coupon Image URL or Upload">
            <ImageInput
              value={reward.coupon_image_url || ""}
              onUrlChange={(value) => update({ coupon_image_url: value })}
              onFileChange={onCouponImageUpload}
            />
          </Field>
        </div>
      )}
    </div>
  );
}

function AmountPicker({
  value,
  min,
  max,
  step,
  quickValues,
  onChange,
}: {
  value: number;
  min: number;
  max: number;
  step: number;
  quickValues: number[];
  onChange: (value: number) => void;
}) {
  function clamp(nextValue: number) {
    return Math.max(min, Math.min(max, nextValue));
  }

  return (
    <div className="space-y-3 rounded-xl border-2 border-border bg-background p-3">
      <div className="flex items-center justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange(clamp(Number(value) - step))}
        >
          -{step}
        </Button>

        <div className="min-w-24 rounded-lg border-2 border-border bg-secondary px-4 py-2 text-center font-black">
          {value}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange(clamp(Number(value) + step))}
        >
          +{step}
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
        {quickValues.map((amount) => (
          <Button
            key={amount}
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onChange(amount)}
          >
            {amount}
          </Button>
        ))}
      </div>
    </div>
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
          variant="gradient"
          onClick={onSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Processing..." : submitLabel}
        </Button>
      </div>
    </>
  );
}