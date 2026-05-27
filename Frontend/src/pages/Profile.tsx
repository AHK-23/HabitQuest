import { useEffect, useState } from "react";
import {
  Award,
  CheckCircle2,
  Camera,
  Coins,
  Gem,
  Shield,
  Sparkles,
  User,
  UserPlus,
  XCircle,
  Upload,
} from "lucide-react";

import { Header } from "@/components/Header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { XPProgressBar } from "@/components/XPProgressBar";

import {
  getMe,
  uploadProfileAvatar,
  getModeratorApplicationStatus,
  submitModeratorApplication,
  type ModeratorApplicationStatus,
} from "@/api/authApi";
import {
  equipProfileFrame,
  getUserBadges,
  getUserDashboardStats,
  getUserInventory,
  unequipProfileFrame,
} from "@/api/gamificationApi";

import type { AuthUser } from "@/types";
import type {
  UserBadge,
  UserDashboardStats,
  UserInventory,
} from "@/api/gamificationApi";
import {
  calculateCurrentLevelXp,
  calculateLevel,
  getRankTitle,
} from "@/lib/habitquest/level";

import { resolveImageUrl } from "@/lib/imageUrl";

function getStoredUser(): AuthUser | null {
  const storedUser = localStorage.getItem("habitquest_user");

  if (!storedUser) return null;

  try {
    return JSON.parse(storedUser) as AuthUser;
  } catch {
    return null;
  }
}

function getRoleNames(authUser: AuthUser | null) {
  if (!authUser) return [];

  const roleNames: string[] = [];

  const directRole = (authUser as any)?.role;

  if (directRole) {
    roleNames.push(directRole);
  }

  const roles = (authUser as any)?.roles;

  if (Array.isArray(roles)) {
    roles.forEach((role: any) => {
      if (typeof role === "string") {
        roleNames.push(role);
      } else if (role?.name) {
        roleNames.push(role.name);
      }
    });
  }

  return Array.from(new Set(roleNames));
}

function getRoleLabel(roleNames: string[]) {
  if (roleNames.includes("super_admin")) return "Super Admin";
  if (roleNames.includes("admin")) return "Admin";
  if (roleNames.includes("moderator")) return "Moderator";
  return "User";
}

function getModeratorStatusBadge(status?: string) {
  if (status === "pending") {
    return "bg-warning text-warning-foreground";
  }

  if (status === "approved") {
    return "bg-success text-white";
  }

  if (status === "rejected_waiting") {
    return "bg-destructive text-white";
  }

  if (status === "rejected_can_reapply") {
    return "bg-primary text-primary-foreground";
  }

  return "bg-secondary text-secondary-foreground";
}

export default function Profile() {
  const [authUser, setAuthUser] = useState<AuthUser | null>(() =>
    getStoredUser()
  );

  const fallbackTotalXp = authUser?.profile?.total_xp || 0;
  const fallbackLevel = calculateLevel(fallbackTotalXp);
  const fallbackCurrentXp = calculateCurrentLevelXp(fallbackTotalXp);
  const fallbackRankTitle = getRankTitle(fallbackLevel);

  const [stats, setStats] = useState<UserDashboardStats | null>(null);
  const [badges, setBadges] = useState<UserBadge[]>([]);
const [avatarPreviewUrl, setAvatarPreviewUrl] = useState("");
const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
const [avatarMessage, setAvatarMessage] = useState("");
const [avatarError, setAvatarError] = useState("");
  const [moderatorStatus, setModeratorStatus] =
    useState<ModeratorApplicationStatus | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [inventory, setInventory] = useState<UserInventory[]>([]);
const [frameMessage, setFrameMessage] = useState("");
const [frameError, setFrameError] = useState("");
const [isFrameProcessing, setIsFrameProcessing] = useState(false);
  const [isApplyingModerator, setIsApplyingModerator] = useState(false);
  const [showModeratorModal, setShowModeratorModal] = useState(false);
  const [moderatorReason, setModeratorReason] = useState(
    "I would like to help keep the HabitQuest community safe, helpful, and friendly. I am an active HabitQuest user and understand the community rules."
  );
  const [moderatorMessage, setModeratorMessage] = useState("");
  const [moderatorError, setModeratorError] = useState("");

  async function refreshCurrentUser() {
    const freshUser = await getMe();
    setAuthUser(freshUser);
    localStorage.setItem("habitquest_user", JSON.stringify(freshUser));
    return freshUser;
  }

useEffect(() => {
  async function loadProfileData() {
    try {
      const [freshUser, statsData, badgesData, inventoryData] =
        await Promise.all([
          getMe(),
          getUserDashboardStats(),
          getUserBadges(),
          getUserInventory(),
        ]);

      setAuthUser(freshUser);
      localStorage.setItem("habitquest_user", JSON.stringify(freshUser));

      setStats(statsData);
      setBadges(badgesData);
      setInventory(inventoryData);
    } catch (error) {
      console.error("Failed to load profile data:", error);
    } finally {
      setIsLoading(false);
    }
  }

  loadProfileData();
}, []);

  function openModeratorModal() {
    setModeratorMessage("");
    setModeratorError("");
    setShowModeratorModal(true);
  }

  function closeModeratorModal() {
    if (isApplyingModerator) return;

    setShowModeratorModal(false);
    setModeratorMessage("");
    setModeratorError("");
  }

  async function handleSubmitModeratorApplication() {
    if (moderatorReason.trim().length < 20) {
      setModeratorError("Please write at least 20 characters for your reason.");
      return;
    }

    setIsApplyingModerator(true);
    setModeratorMessage("");
    setModeratorError("");

    try {
      const result = await submitModeratorApplication({
        reason: moderatorReason.trim(),
      });

      setModeratorMessage(
        result.message || "Moderator application submitted successfully."
      );

      const freshStatus = await getModeratorApplicationStatus();
      setModeratorStatus(freshStatus);

      await refreshCurrentUser();
    } catch (error: any) {
      console.error("Failed to submit moderator application:", error);

      setModeratorError(
        error?.response?.data?.message ||
          error?.response?.data?.errors?.reason?.[0] ||
          error?.response?.data?.errors?.application?.[0] ||
          error?.response?.data?.errors?.moderator?.[0] ||
          "Failed to submit moderator application."
      );
    } finally {
      setIsApplyingModerator(false);
    }
  }

  const level = stats?.current_level ?? fallbackLevel;
  const rankTitle = stats?.rank_title ?? fallbackRankTitle;
  const totalXp = stats?.total_xp ?? fallbackTotalXp;
  const currentXp = stats?.current_level_xp ?? fallbackCurrentXp;
  const coins = stats?.coins ?? authUser?.profile?.coins ?? 0;
  const gems = stats?.gems ?? authUser?.profile?.gems ?? 0;
  const streak = stats?.global_streak ?? 0;

  const roleNames = getRoleNames(authUser);
  const roleLabel = getRoleLabel(roleNames);
  const isModerator = roleNames.includes("moderator");

  const activeFrame = authUser?.profile?.active_profile_frame || null;
  const activeFrameUrl = resolveImageUrl(activeFrame?.image_url);
 async function handleAvatarFileChange(
  event: React.ChangeEvent<HTMLInputElement>
) {
  console.log("Avatar file change triggered");

  const file = event.target.files?.[0];

  setAvatarMessage("");
  setAvatarError("");

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    setAvatarError("Please select a valid image file.");
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    setAvatarError("Profile picture must be smaller than 2MB.");
    return;
  }

  setAvatarPreviewUrl(URL.createObjectURL(file));
  setIsUploadingAvatar(true);

  try {
    console.log("Uploading avatar to backend...");

    const result = await uploadProfileAvatar(file);

    console.log("Avatar upload response:", result);

    setAuthUser(result.user);
    localStorage.setItem("habitquest_user", JSON.stringify(result.user));

    setAvatarPreviewUrl("");
    setAvatarMessage(result.message || "Profile picture updated successfully.");
  } catch (error: any) {
    console.error("Avatar upload failed:", error);

    setAvatarPreviewUrl("");

    setAvatarError(
      error?.response?.data?.message ||
        error?.response?.data?.errors?.avatar?.[0] ||
        "Failed to upload profile picture."
    );
  } finally {
    setIsUploadingAvatar(false);
    event.target.value = "";
  }
}
async function handleEquipProfileFrame(inventoryItemId: number) {
  setFrameMessage("");
  setFrameError("");
  setIsFrameProcessing(true);

  try {
    const result = await equipProfileFrame(inventoryItemId);

    const freshUser = await getMe();

    setAuthUser(freshUser);
    localStorage.setItem("habitquest_user", JSON.stringify(freshUser));

    setFrameMessage(
      result.message || "Profile frame equipped successfully."
    );
  } catch (error: any) {
    setFrameError(
      error?.response?.data?.message || "Failed to equip profile frame."
    );
  } finally {
    setIsFrameProcessing(false);
  }
}

async function handleUnequipProfileFrame() {
  setFrameMessage("");
  setFrameError("");
  setIsFrameProcessing(true);

  try {
    const result = await unequipProfileFrame();

    const freshUser = await getMe();

    setAuthUser(freshUser);
    localStorage.setItem("habitquest_user", JSON.stringify(freshUser));

    setFrameMessage(
      result.message || "Profile frame unequipped successfully."
    );
  } catch (error: any) {
    setFrameError(
      error?.response?.data?.message || "Failed to unequip profile frame."
    );
  } finally {
    setIsFrameProcessing(false);
  }
}
  return (
    <div className="min-h-screen bg-background">
      <Header
        userName={authUser?.name || "Player"}
        level={level}
        streak={streak}
      />

      <main className="container px-4 py-8">
        <section className="mb-8 animate-fade-in">
          <h1 className="font-display text-3xl md:text-4xl font-bold">
            My Profile
          </h1>

          <p className="text-muted-foreground mt-2 font-medium">
            View your account, level, XP, badges, wallet, and profile frame.
          </p>

          {isLoading && (
            <p className="text-sm text-muted-foreground mt-2 font-bold">
              Loading profile...
            </p>
          )}
        </section>

        <section className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Account
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="space-y-4">
  <div className="relative mx-auto h-36 w-36">
    <div className="absolute inset-5 border-2 border-border bg-primary/10 flex items-center justify-center [box-shadow:var(--shadow-brutal-sm)] overflow-hidden">
      {avatarPreviewUrl ? (
        <img
          src={avatarPreviewUrl}
          alt="Profile preview"
          className="h-full w-full object-cover"
        />
      ) : authUser?.avatar_url ? (
        <img
          src={resolveImageUrl(authUser.avatar_url) || authUser.avatar_url}
          alt={authUser?.name || "User avatar"}
          className="h-full w-full object-cover"
        />
      ) : (
        <User className="w-12 h-12 text-primary" />
      )}
    </div>

    {activeFrameUrl && (
      <img
        src={activeFrameUrl}
        alt={activeFrame?.name || "Profile frame"}
        className="absolute inset-0 h-full w-full object-contain pointer-events-none z-10"
      />
    )}

    <label className="absolute bottom-1 right-1 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-border bg-card [box-shadow:var(--shadow-brutal-sm)] hover:bg-secondary">
      <Camera className="h-5 w-5" />
      <input
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/webp"
        className="hidden"
        onChange={handleAvatarFileChange}
        disabled={isUploadingAvatar}
      />
    </label>
  </div>

  {isUploadingAvatar && (
    <p className="text-center text-sm font-bold text-muted-foreground">
      Uploading profile picture...
    </p>
  )}

  {avatarMessage && (
    <div className="rounded-xl border-2 border-success bg-success/10 p-3">
      <p className="text-sm font-bold text-success">{avatarMessage}</p>
    </div>
  )}

  {avatarError && (
    <div className="rounded-xl border-2 border-destructive bg-destructive/10 p-3">
      <p className="text-sm font-bold text-destructive">{avatarError}</p>
    </div>
  )}
</div>
              <div className="text-center">
                <h2 className="font-display text-2xl font-bold">
                  {authUser?.name || "Player"}
                </h2>

                <p className="text-sm text-muted-foreground font-medium">
                  {authUser?.email || "No email"}
                </p>

                <Badge
                  className={`mt-3 ${
                    isModerator
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-secondary-foreground"
                  }`}
                >
                  {roleLabel}
                </Badge>
              </div>

              <div className="flex flex-wrap justify-center gap-2">
                <Badge variant="outline">
                  Status: {authUser?.status || "unknown"}
                </Badge>

                {roleNames.map((role) => (
                  <Badge key={role} variant="outline">
                    {role}
                  </Badge>
                ))}
              </div>

  <div className="rounded-xl border-2 border-border bg-muted p-4 space-y-4">
  <div>
    <p className="text-xs text-muted-foreground font-bold">
      Active Profile Frame
    </p>

    <p className="font-bold">
      {activeFrame
        ? activeFrame.name
        : authUser?.profile?.active_profile_frame_id
        ? `Frame ID: ${authUser.profile.active_profile_frame_id}`
        : "No frame selected"}
    </p>

    {activeFrame?.description && (
      <p className="text-sm text-muted-foreground font-medium mt-1">
        {activeFrame.description}
      </p>
    )}
  </div>

  {activeFrame && (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="w-full"
      onClick={handleUnequipProfileFrame}
      disabled={isFrameProcessing}
    >
      {isFrameProcessing ? "Processing..." : "Unequip Frame"}
    </Button>
  )}

  {frameMessage && (
    <div className="rounded-xl border-2 border-success bg-success/10 p-3">
      <p className="text-sm font-bold text-success">{frameMessage}</p>
    </div>
  )}

  {frameError && (
    <div className="rounded-xl border-2 border-destructive bg-destructive/10 p-3">
      <p className="text-sm font-bold text-destructive">{frameError}</p>
    </div>
  )}
</div>
<div className="rounded-xl border-2 border-border bg-muted p-4 space-y-4">
  <div>
    <p className="text-xs text-muted-foreground font-bold">
      Owned Profile Frames
    </p>
    <p className="text-sm text-muted-foreground font-medium">
      Equip or change your profile frame.
    </p>
  </div>

  {inventory.filter((inventoryItem) => inventoryItem.item?.item_type === "profile_frame")
    .length === 0 && (
    <p className="text-sm font-medium text-muted-foreground">
      You do not own any profile frames yet.
    </p>
  )}

  <div className="space-y-3">
    {inventory
      .filter((inventoryItem) => inventoryItem.item?.item_type === "profile_frame")
      .map((inventoryItem) => {
        const frame = inventoryItem.item;

        if (!frame) return null;

        const isActive =
          authUser?.profile?.active_profile_frame_id === frame.id;

        return (
          <div
            key={inventoryItem.id}
            className="rounded-xl border-2 border-border bg-card p-3"
          >
            <div className="flex items-center gap-3">
              {frame.image_url ? (
                <img
                  src={resolveImageUrl(frame.image_url) || frame.image_url}
                  alt={frame.name}
                  className="h-14 w-14 object-contain rounded-lg border-2 border-border bg-background"
                />
              ) : (
                <div className="h-14 w-14 rounded-lg border-2 border-border bg-background flex items-center justify-center">
                  <User className="h-6 w-6 text-muted-foreground" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="font-bold truncate">{frame.name}</p>
                <p className="text-xs text-muted-foreground font-medium line-clamp-2">
                  {frame.description || "Profile frame"}
                </p>
              </div>

              <Button
                type="button"
                size="sm"
                variant={isActive ? "outline" : "gradient"}
                onClick={() => handleEquipProfileFrame(frame.id)}
                disabled={isActive || isFrameProcessing}
              >
                {isActive ? "Equipped" : "Equip"}
              </Button>
            </div>
          </div>
        );
      })}
  </div>
</div>
            </CardContent>
          </Card>

          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Progress
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="rounded-xl border-2 border-border bg-secondary p-4">
                    <p className="text-xs text-muted-foreground font-bold">
                      Level
                    </p>
                    <p className="font-display text-2xl font-bold">{level}</p>
                  </div>

                  <div className="rounded-xl border-2 border-border bg-secondary p-4">
                    <p className="text-xs text-muted-foreground font-bold">
                      Rank
                    </p>
                    <p className="font-display text-xl font-bold">
                      {rankTitle}
                    </p>
                  </div>

                  <div className="rounded-xl border-2 border-border bg-secondary p-4">
                    <p className="text-xs text-muted-foreground font-bold">
                      Total XP
                    </p>
                    <p className="font-display text-xl font-bold">
                      {totalXp.toLocaleString()}
                    </p>
                  </div>

                  <div className="rounded-xl border-2 border-border bg-secondary p-4">
                    <p className="text-xs text-muted-foreground font-bold">
                      Streak
                    </p>
                    <p className="font-display text-xl font-bold">
                      {streak} days
                    </p>
                  </div>
                </div>

                <XPProgressBar currentXP={currentXp} maxXP={1000} />
              </CardContent>
            </Card>

            <section className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="w-5 h-5" />
                    Badges
                  </CardTitle>
                </CardHeader>

                <CardContent>
                  {!isLoading && badges.length === 0 && (
                    <p className="text-muted-foreground font-medium">
                      No badges earned yet.
                    </p>
                  )}

                  <div className="grid sm:grid-cols-2 gap-4">
                    {badges.map((userBadge) => (
                      <div
                        key={userBadge.id}
                        className="rounded-xl border-2 border-border bg-secondary p-4"
                      >
                        <div className="mb-2">
                          {userBadge.badge?.icon_url ? (
                            <img
                              src={
                                resolveImageUrl(userBadge.badge.icon_url) ||
                                userBadge.badge.icon_url
                              }
                              alt={userBadge.badge?.name || "Badge"}
                              className="h-10 w-10 rounded-lg object-cover"
                            />
                          ) : (
                            <span className="text-3xl">🏅</span>
                          )}
                        </div>

                        <p className="font-bold">
                          {userBadge.badge?.name || "Badge"}
                        </p>

                        <p className="text-xs text-muted-foreground font-medium mt-1">
                          {userBadge.badge?.description || "No description"}
                        </p>

                        <Badge variant="outline" className="mt-3">
                          Earned: {userBadge.earned_at}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Coins className="w-5 h-5" />
                    Wallet
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="rounded-xl border-2 border-border bg-secondary p-4">
                    <div className="flex items-center gap-2">
                      <Coins className="w-5 h-5" />
                      <p className="font-bold">Coins</p>
                    </div>

                    <p className="font-display text-4xl font-bold mt-2">
                      {coins.toLocaleString()}
                    </p>

                    <p className="text-sm text-muted-foreground font-medium mt-1">
                      Earned from level ups and rewards.
                    </p>
                  </div>

                  <div className="rounded-xl border-2 border-border bg-secondary p-4">
                    <div className="flex items-center gap-2">
                      <Gem className="w-5 h-5" />
                      <p className="font-bold">Gems</p>
                    </div>

                    <p className="font-display text-4xl font-bold mt-2">
                      {gems.toLocaleString()}
                    </p>

                    <p className="text-sm text-muted-foreground font-medium mt-1">
                      Used for joining challenges and special rewards.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </section>

            <Card>
  <CardHeader>
    <CardTitle className="flex items-center gap-2">
      <UserPlus className="w-5 h-5" />
      Apply Moderator
    </CardTitle>
  </CardHeader>

  <CardContent className="space-y-4">
    {moderatorStatus && (
      <div className="rounded-xl border-2 border-border bg-secondary p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className={getModeratorStatusBadge(moderatorStatus.status)}>
            {moderatorStatus.status.replace(/_/g, " ")}
          </Badge>

          {moderatorStatus.days_left > 0 && (
            <Badge variant="outline">
              Wait {moderatorStatus.days_left} day(s)
            </Badge>
          )}
        </div>

        <p className="text-sm font-medium text-muted-foreground mt-2">
          {moderatorStatus.message}
        </p>

        {moderatorStatus.latest_application?.admin_note && (
          <p className="text-xs font-bold text-muted-foreground mt-2">
            Admin note: {moderatorStatus.latest_application.admin_note}
          </p>
        )}
      </div>
    )}

    {moderatorStatus?.is_moderator || isModerator ? (
      <div className="rounded-xl border-2 border-success bg-success/10 p-4">
        <p className="font-bold text-success flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5" />
          You are moderator.
        </p>
        <p className="text-sm text-muted-foreground font-medium mt-1">
          You can access report management while your moderator role is active.
        </p>
      </div>
    ) : (moderatorStatus?.can_apply ??
        (authUser?.role === "user" && authUser?.status === "active")) ? (
      <>
        <p className="text-sm text-muted-foreground font-medium">
          Apply to become a moderator and help keep the HabitQuest community
          safe, helpful, and friendly.
        </p>

        <Button type="button" variant="gradient" onClick={openModeratorModal}>
          <UserPlus className="w-4 h-4 mr-1" />
          Apply Moderator
        </Button>
      </>
    ) : (
      <Button type="button" variant="outline" disabled>
        <XCircle className="w-4 h-4 mr-1" />
        Apply Moderator Unavailable
      </Button>
    )}
  </CardContent>
</Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Account Rules
                </CardTitle>
              </CardHeader>

              <CardContent>
                <p className="text-sm text-muted-foreground font-medium">
                  Muted users can still track habits, but cannot post, comment,
                  or reply. Banned users must submit a ban appeal before using
                  the platform again.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      {showModeratorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <Card className="w-full max-w-lg border-2 border-border bg-card [box-shadow:var(--shadow-brutal)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-primary" />
                Confirm Moderator Application
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <p className="text-sm font-medium text-muted-foreground">
                Are you sure you want to apply to become a moderator? Your
                application will stay pending until reviewed by admin.
              </p>

              <div className="space-y-2">
                <p className="text-sm font-bold">Application Reason</p>

                <Textarea
                  value={moderatorReason}
                  onChange={(event) => setModeratorReason(event.target.value)}
                  className="min-h-28"
                  placeholder="Explain why you want to become a moderator..."
                />
              </div>

              {moderatorMessage && (
                <div className="rounded-xl border-2 border-success bg-success/10 p-3">
                  <p className="text-sm font-bold text-success">
                    {moderatorMessage}
                  </p>
                </div>
              )}

              {moderatorError && (
                <div className="rounded-xl border-2 border-destructive bg-destructive/10 p-3">
                  <p className="text-sm font-bold text-destructive">
                    {moderatorError}
                  </p>
                </div>
              )}

              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeModeratorModal}
                  disabled={isApplyingModerator}
                >
                  {moderatorMessage ? "Close" : "Cancel"}
                </Button>

                {!moderatorMessage && (
                  <Button
                    type="button"
                    variant="gradient"
                    onClick={handleSubmitModeratorApplication}
                    disabled={isApplyingModerator}
                  >
                    {isApplyingModerator ? "Submitting..." : "Submit Application"}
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