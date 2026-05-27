import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  Award,
  CheckCircle2,
  Coins,
  Gem,
  Gift,
  Lock,
  Map,
  RefreshCcw,
  Sparkles,
  Star,
  Trophy,
  Zap,
} from "lucide-react";

import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

import {
  claimBadge,
  claimMilestoneReward,
  getClaimableBadges,
  getLevelMap,
  type ClaimableBadge,
  type ClaimableBadgeReward,
} from "@/api/gamificationApi";

import type { AuthUser } from "@/types";
import type {
  LevelMapMilestone,
  LevelMapNode,
  LevelMapResponse,
  LevelMapReward,
} from "@/types/gamification";

type ClaimTarget =
  | { type: "milestone"; milestone: LevelMapMilestone }
  | { type: "badge"; badge: ClaimableBadge }
  | null;

type SuccessMessage = {
  title: string;
  message: string;
  rewards?: string[];
} | null;

function formatReward(reward: LevelMapReward) {
  if (reward.reward_type === "coins") {
    return `${reward.reward_value ?? 0} coins`;
  }

  if (reward.reward_type === "gems") {
    return `${reward.reward_value ?? 0} gems`;
  }

  if (reward.reward_type === "xp_booster") {
    return `${reward.booster_multiplier ?? 2}x XP booster for ${
      reward.booster_duration_days ?? 1
    } day(s)`;
  }

  if (reward.reward_type === "streak_restore") {
    return `Streak restore x${reward.quantity ?? 1}`;
  }

  if (reward.reward_type === "profile_frame") {
    return `Profile frame x${reward.quantity ?? 1}`;
  }

  if (reward.reward_type === "coupon") {
    return `Coupon x${reward.quantity ?? 1}`;
  }

  if (reward.reward_type === "badge") {
    return `Badge: ${reward.reward_name || "Reward badge"}`;
  }

  return `${reward.reward_type} x${reward.quantity ?? 1}`;
}

function formatBadgeReward(reward: ClaimableBadgeReward) {
  if (reward.reward_type === "coins") {
    return `${reward.reward_value ?? 0} coins`;
  }

  if (reward.reward_type === "gems") {
    return `${reward.reward_value ?? 0} gems`;
  }

  if (reward.reward_type === "xp_booster") {
    return `${reward.booster_multiplier ?? 2}x XP booster for ${
      reward.booster_duration_days ?? 1
    } day(s)`;
  }

  if (reward.reward_type === "streak_restore") {
    return `Streak restore x${reward.quantity ?? 1}`;
  }

  if (reward.reward_type === "coupon") {
    return reward.coupon_name || reward.reward_name || "Coupon";
  }

  return reward.reward_name || reward.reward_type;
}

function RewardIcon({ reward }: { reward: LevelMapReward }) {
  if (reward.reward_type === "coins") {
    return <Coins className="w-4 h-4" />;
  }

  if (reward.reward_type === "gems") {
    return <Gem className="w-4 h-4" />;
  }

  if (reward.reward_type === "xp_booster") {
    return <Zap className="w-4 h-4" />;
  }

  if (reward.reward_type === "streak_restore") {
    return <Sparkles className="w-4 h-4" />;
  }

  return <Gift className="w-4 h-4" />;
}

function BadgeRewardIcon({ reward }: { reward: ClaimableBadgeReward }) {
  if (reward.reward_type === "coins") {
    return <Coins className="w-4 h-4" />;
  }

  if (reward.reward_type === "gems") {
    return <Gem className="w-4 h-4" />;
  }

  if (reward.reward_type === "xp_booster") {
    return <Zap className="w-4 h-4" />;
  }

  if (reward.reward_type === "streak_restore") {
    return <Sparkles className="w-4 h-4" />;
  }

  return <Gift className="w-4 h-4" />;
}

function formatConditionKey(key: string) {
  if (key === "level") return "Level";
  if (key === "completed_habits") return "Completed Habits";
  if (key === "completed_challenges") return "Completed Challenges";
  if (key === "login_streak") return "Login Streak";

  return key.replace(/_/g, " ");
}

function getNodeClasses(node: LevelMapNode) {
  if (node.is_current) {
    return "border-primary bg-primary/15 [box-shadow:var(--shadow-brutal)] scale-[1.02]";
  }

  if (node.has_claimable_reward) {
    return "border-warning bg-warning/15 [box-shadow:var(--shadow-brutal-sm)]";
  }

  if (node.is_reached) {
    return "border-success bg-success/10";
  }

  if (node.is_future_limit_edge) {
    return "border-border bg-secondary opacity-40";
  }

  return "border-border bg-secondary opacity-75";
}

function getLineClasses(node: LevelMapNode) {
  if (node.is_reached || node.is_current) {
    return "bg-success";
  }

  if (node.is_future_limit_edge) {
    return "bg-gradient-to-r from-border to-transparent";
  }

  return "bg-border";
}

interface LevelNodeProps {
  node: LevelMapNode;
  claimingMilestoneId: number | null;
  onClaimMilestone: (milestone: LevelMapMilestone) => void;
}

function LevelNode({
  node,
  claimingMilestoneId,
  onClaimMilestone,
}: LevelNodeProps) {
  const allRewards = [...node.base_rewards];

  const claimableMilestones = node.milestones.filter(
    (milestone) => milestone.can_claim
  );

  const claimedMilestones = node.milestones.filter(
    (milestone) => milestone.is_claimed
  );

  const lockedMilestones = node.milestones.filter(
    (milestone) => !milestone.can_claim && !milestone.is_claimed
  );

  return (
    <div
      id={`level-node-${node.level}`}
      className="relative flex flex-col items-center min-w-[320px] max-w-[320px] scroll-mx-32"
    >
      <div className="relative flex items-center justify-center w-full mb-4">
        <div
          className={`absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2 rounded-full ${getLineClasses(
            node
          )}`}
        />

        <div
          className={`relative z-10 w-16 h-16 rounded-2xl border-2 flex items-center justify-center shrink-0 transition-all ${getNodeClasses(
            node
          )}`}
        >
          {node.is_current ? (
            <Star className="w-7 h-7 text-primary" />
          ) : node.has_claimable_reward ? (
            <Gift className="w-7 h-7 text-warning" />
          ) : node.is_reached ? (
            <CheckCircle2 className="w-7 h-7 text-success" />
          ) : (
            <Lock className="w-6 h-6 text-muted-foreground" />
          )}
        </div>
      </div>

      <Card
        className={`w-full border-2 mb-6 transition-all ${getNodeClasses(
          node
        )}`}
      >
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                Level {node.level}
              </CardTitle>

              <p className="text-xs text-muted-foreground font-bold mt-1">
                Required XP: {node.required_total_xp.toLocaleString()}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {node.is_current && (
                <Badge className="bg-primary text-primary-foreground">
                  Current Level
                </Badge>
              )}

              {node.is_reached && !node.is_current && (
                <Badge className="bg-success text-white">Reached</Badge>
              )}

              {node.has_claimable_reward && (
                <Badge className="bg-warning text-warning-foreground animate-pulse">
                  Unclaimed Reward
                </Badge>
              )}

              {node.is_future && <Badge variant="outline">Upcoming</Badge>}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="rounded-xl border-2 border-border bg-card p-3">
            <p className="text-sm font-bold mb-2">Level Reward</p>

            <div className="flex flex-wrap gap-2">
              {allRewards.map((reward, index) => (
                <Badge
                  key={`${node.level}-base-${index}`}
                  variant="outline"
                  className="gap-1.5 bg-background"
                >
                  <RewardIcon reward={reward} />
                  {formatReward(reward)}
                </Badge>
              ))}
            </div>
          </div>

          {node.milestones.length > 0 && (
            <div className="space-y-3">
              <p className="text-sm font-bold flex items-center gap-2">
                <Gift className="w-4 h-4" />
                Milestone Rewards
              </p>

              {[
                ...claimableMilestones,
                ...claimedMilestones,
                ...lockedMilestones,
              ].map((milestone) => (
                <div
                  key={milestone.id}
                  className={`rounded-xl border-2 p-3 ${
                    milestone.can_claim
                      ? "border-warning bg-warning/10"
                      : milestone.is_claimed
                      ? "border-success bg-success/10"
                      : "border-border bg-card"
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                    <div>
                      <p className="font-bold">{milestone.name}</p>

                      <p className="text-xs text-muted-foreground font-medium mt-1">
                        {milestone.description ||
                          `Reach level ${milestone.requirement_value}`}
                      </p>
                    </div>

                    {milestone.can_claim ? (
                      <Button
                        type="button"
                        variant="gradient"
                        size="sm"
                        disabled={claimingMilestoneId === milestone.id}
                        onClick={() => onClaimMilestone(milestone)}
                      >
                        {claimingMilestoneId === milestone.id
                          ? "Claiming..."
                          : "Claim"}
                      </Button>
                    ) : milestone.is_claimed ? (
                      <Badge className="bg-success text-white">Claimed</Badge>
                    ) : (
                      <Badge variant="outline">Locked</Badge>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 mt-3">
                    {milestone.rewards.map((reward) => (
                      <Badge
                        key={`${milestone.id}-${reward.id}`}
                        variant="outline"
                        className="gap-1.5 bg-background"
                      >
                        <RewardIcon reward={reward} />
                        {formatReward(reward)}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ClaimableBadgeCard({
  badge,
  claimingBadgeId,
  onClaimBadge,
}: {
  badge: ClaimableBadge;
  claimingBadgeId: number | null;
  onClaimBadge: (badge: ClaimableBadge) => void;
}) {
  const progressPercent = Math.min(
    100,
    Math.round((badge.progress / badge.condition_value) * 100)
  );

  return (
    <Card
      className={`border-2 ${
        badge.is_claimable
          ? "border-warning bg-warning/10 [box-shadow:var(--shadow-brutal-sm)]"
          : "border-border bg-secondary"
      }`}
    >
      <CardContent className="p-4 space-y-3">
        <div className="flex gap-3">
          {badge.icon_url ? (
            <img
              src={badge.icon_url}
              alt={badge.name}
              className="h-14 w-14 shrink-0 rounded-xl border-2 border-border bg-background object-cover"
            />
          ) : (
            <div className="h-14 w-14 shrink-0 rounded-xl border-2 border-border bg-background flex items-center justify-center">
              <Award className="w-6 h-6 text-muted-foreground" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-bold truncate">{badge.name}</p>

              {badge.is_claimable ? (
                <Badge className="bg-warning text-warning-foreground">
                  Claimable
                </Badge>
              ) : (
                <Badge variant="outline">Locked</Badge>
              )}

              {badge.is_backward_claimable && (
                <Badge variant="outline">Backward Claimable</Badge>
              )}
            </div>

            <p className="text-xs text-muted-foreground font-medium mt-1 line-clamp-2">
              {badge.description || "No description."}
            </p>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs font-bold text-muted-foreground mb-1">
            <span>{formatConditionKey(badge.condition_key)}</span>
            <span>
              {badge.progress} / {badge.condition_value}
            </span>
          </div>

          <Progress value={progressPercent} />
        </div>

        {badge.rewards.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {badge.rewards.map((reward) => (
              <Badge
                key={reward.id}
                variant="outline"
                className="gap-1.5 bg-background"
              >
                <BadgeRewardIcon reward={reward} />
                {formatBadgeReward(reward)}
              </Badge>
            ))}
          </div>
        )}

        {badge.is_claimable && (
          <Button
            type="button"
            variant="gradient"
            className="w-full"
            disabled={claimingBadgeId === badge.id}
            onClick={() => onClaimBadge(badge)}
          >
            {claimingBadgeId === badge.id ? "Claiming..." : "Claim Badge"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export default function LevelMap() {
  const storedUser = localStorage.getItem("habitquest_user");
  const authUser: AuthUser | null = storedUser ? JSON.parse(storedUser) : null;

  const [levelMap, setLevelMap] = useState<LevelMapResponse | null>(null);
  const [claimableBadges, setClaimableBadges] = useState<ClaimableBadge[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [claimingMilestoneId, setClaimingMilestoneId] = useState<number | null>(
    null
  );
  const [claimingBadgeId, setClaimingBadgeId] = useState<number | null>(null);

  const [claimTarget, setClaimTarget] = useState<ClaimTarget>(null);
  const [successMessage, setSuccessMessage] = useState<SuccessMessage>(null);
  const [claimError, setClaimError] = useState("");

  const hasFocusedInitialLevel = useRef(false);
  const mapScrollRef = useRef<HTMLDivElement | null>(null);

  const unclaimedNodes = useMemo(() => {
    return levelMap?.nodes.filter((node) => node.has_claimable_reward) || [];
  }, [levelMap]);

  const visibleClaimableBadges = useMemo(() => {
    return claimableBadges.filter((badge) => badge.is_claimable);
  }, [claimableBadges]);

  async function loadClaimableBadges() {
    try {
      const data = await getClaimableBadges();
      setClaimableBadges(data);
    } catch (error) {
      console.error("Failed to load claimable badges:", error);
      setClaimableBadges([]);
    }
  }

  async function loadLevelMap(shouldFocusCurrent = false) {
    setIsLoading(true);

    try {
      const [mapData, badgeData] = await Promise.all([
        getLevelMap(),
        getClaimableBadges(),
      ]);

      setLevelMap(mapData);
      setClaimableBadges(badgeData);

      setTimeout(() => {
        if (shouldFocusCurrent || !hasFocusedInitialLevel.current) {
          scrollToLevel(mapData.current_level);
          hasFocusedInitialLevel.current = true;
        }
      }, 150);
    } catch (error) {
      console.error("Failed to load level map:", error);
      setClaimError("Failed to load level map.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadLevelMap(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function scrollToLevel(level: number) {
    const container = mapScrollRef.current;
    const target = document.getElementById(`level-node-${level}`);

    if (!container || !target) return;

    const containerRect = container.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    const currentScrollLeft = container.scrollLeft;
    const targetCenterOffset =
      targetRect.left - containerRect.left + targetRect.width / 2;

    const nextScrollLeft =
      currentScrollLeft + targetCenterOffset - containerRect.width / 2;

    container.scrollTo({
      left: nextScrollLeft,
      behavior: "smooth",
    });
  }

  function handleMapWheel(e: React.WheelEvent<HTMLDivElement>) {
    const container = mapScrollRef.current;

    if (!container) return;

    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      container.scrollLeft += e.deltaY;
    }
  }

  function openMilestoneClaimModal(milestone: LevelMapMilestone) {
    setClaimError("");
    setSuccessMessage(null);
    setClaimTarget({ type: "milestone", milestone });
  }

  function openBadgeClaimModal(badge: ClaimableBadge) {
    setClaimError("");
    setSuccessMessage(null);
    setClaimTarget({ type: "badge", badge });
  }

  function closeClaimModal() {
    if (claimingMilestoneId || claimingBadgeId) return;

    setClaimTarget(null);
    setSuccessMessage(null);
    setClaimError("");
  }

  async function confirmClaim() {
    if (!claimTarget) return;

    setClaimError("");
    setSuccessMessage(null);

    try {
      if (claimTarget.type === "milestone") {
        const milestone = claimTarget.milestone;

        setClaimingMilestoneId(milestone.id);

        const result = await claimMilestoneReward(milestone.id);

        setSuccessMessage({
          title: "Milestone Reward Claimed",
          message: result.message || "Milestone reward claimed successfully.",
          rewards: milestone.rewards.map(formatReward),
        });

        await loadLevelMap(false);
      }

      if (claimTarget.type === "badge") {
        const badge = claimTarget.badge;

        setClaimingBadgeId(badge.id);

        const result = await claimBadge(badge.id);

        setSuccessMessage({
          title: "Badge Claimed",
          message: result.message || "Badge claimed successfully.",
          rewards: result.rewards.map(formatBadgeReward),
        });

        await Promise.all([loadLevelMap(false), loadClaimableBadges()]);
      }
    } catch (error: any) {
      console.error("Failed to claim reward:", error);
      setClaimError(
        error?.response?.data?.message ||
          error?.response?.data?.errors?.badge?.[0] ||
          "Failed to claim reward."
      );
    } finally {
      setClaimingMilestoneId(null);
      setClaimingBadgeId(null);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header
        userName={authUser?.name || "Player"}
        level={authUser?.profile?.current_level || levelMap?.current_level || 1}
        streak={0}
      />

      <main className="container px-4 py-8">
        <section className="mb-6 animate-fade-in">
          <div>
            <h1 className="font-display text-3xl md:text-4xl font-bold flex items-center gap-2">
              <Map className="w-8 h-8 text-primary" />
              Level Map
            </h1>

            <p className="text-muted-foreground mt-2 font-medium">
              Track your level path, view upcoming rewards, and claim
              retrospective milestone rewards and backward-claimable badges.
            </p>

            {isLoading && (
              <p className="text-sm text-muted-foreground mt-2 font-bold">
                Loading level map...
              </p>
            )}
          </div>
        </section>

        {claimError && !claimTarget && (
          <section className="mb-6">
            <Card className="border-2 border-destructive bg-destructive/10">
              <CardContent className="p-4">
                <p className="text-sm font-bold text-destructive">
                  {claimError}
                </p>
              </CardContent>
            </Card>
          </section>
        )}

        {levelMap && (
          <section className="mb-6 grid md:grid-cols-4 gap-4">
            <Card className="border-2 border-border [box-shadow:var(--shadow-brutal-sm)]">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground font-bold">
                  Current Level
                </p>
                <p className="font-display text-3xl font-bold text-primary">
                  {levelMap.current_level}
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-border [box-shadow:var(--shadow-brutal-sm)]">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground font-bold">
                  Total XP
                </p>
                <p className="font-display text-2xl font-bold">
                  {levelMap.total_xp.toLocaleString()}
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-border [box-shadow:var(--shadow-brutal-sm)]">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground font-bold">
                  Unclaimed Rewards
                </p>
                <p className="font-display text-2xl font-bold text-warning">
                  {unclaimedNodes.length}
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-border [box-shadow:var(--shadow-brutal-sm)]">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground font-bold">
                  Claimable Badges
                </p>
                <p className="font-display text-2xl font-bold text-warning">
                  {visibleClaimableBadges.length}
                </p>
              </CardContent>
            </Card>
          </section>
        )}

        {levelMap && (
          <section className="mb-8">
            <Card className="border-2 border-border [box-shadow:var(--shadow-brutal)]">
              <CardHeader>
                <CardTitle>
                  Progress to Level {levelMap.current_level + 1}
                </CardTitle>
              </CardHeader>

              <CardContent>
                <Progress value={(levelMap.current_level_xp / 1000) * 100} />

                <div className="flex justify-between text-xs text-muted-foreground font-bold mt-2">
                  <span>{levelMap.current_level_xp} / 1000 XP</span>
                  <span>Next: Level {levelMap.current_level + 1}</span>
                </div>
              </CardContent>
            </Card>
          </section>
        )}

        {visibleClaimableBadges.length > 0 && (
          <section className="mb-8">
            <Card className="border-2 border-warning bg-warning/10 [box-shadow:var(--shadow-brutal)]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-warning" />
                  Claimable Badges
                </CardTitle>
              </CardHeader>

              <CardContent>
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {visibleClaimableBadges.map((badge) => (
                    <ClaimableBadgeCard
                      key={badge.id}
                      badge={badge}
                      claimingBadgeId={claimingBadgeId}
                      onClaimBadge={openBadgeClaimModal}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>
        )}

        {levelMap && levelMap.first_unclaimed_level && (
          <section className="mb-6">
            <Card className="border-2 border-warning bg-warning/10 [box-shadow:var(--shadow-brutal)]">
              <CardContent className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <p className="font-bold flex items-center gap-2">
                    <Gift className="w-5 h-5 text-warning" />
                    You have unclaimed milestone rewards.
                  </p>

                  <p className="text-sm text-muted-foreground font-medium mt-1">
                    First unclaimed reward is at level{" "}
                    {levelMap.first_unclaimed_level}.
                  </p>
                </div>

                <Button
                  type="button"
                  variant="gradient"
                  onClick={() => scrollToLevel(levelMap.first_unclaimed_level!)}
                >
                  Jump to Reward
                  <ArrowDown className="w-4 h-4 ml-1" />
                </Button>
              </CardContent>
            </Card>
          </section>
        )}

        {levelMap && (
          <section className="w-full">
            <div className="mb-4 rounded-xl border-2 border-border bg-card p-4 [box-shadow:var(--shadow-brutal-sm)]">
              <p className="text-sm font-bold">
                View range: Level {levelMap.start_level} to Level{" "}
                {levelMap.end_level}
              </p>

              <p className="text-xs text-muted-foreground font-medium mt-1">
                Previous levels and upcoming 100 levels are viewable. Scroll
                sideways to explore the level map. Mouse wheel also scrolls
                horizontally.
              </p>
            </div>

            <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border-2 border-border bg-secondary p-4 [box-shadow:var(--shadow-brutal-sm)]">
              {levelMap.first_unclaimed_level && (
                <Button
                  type="button"
                  variant="gradient"
                  onClick={() => scrollToLevel(levelMap.first_unclaimed_level!)}
                  className="gap-2"
                >
                  <Gift className="w-4 h-4" />
                  Go to Unclaimed Reward
                </Button>
              )}

              <Button
                type="button"
                variant="outline"
                onClick={() => scrollToLevel(levelMap.current_level)}
                className="gap-2"
              >
                <Star className="w-4 h-4" />
                Go to My Level
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => loadLevelMap(false)}
                className="gap-2"
              >
                <RefreshCcw className="w-4 h-4" />
                Refresh
              </Button>
            </div>

            <div
              ref={mapScrollRef}
              onWheel={handleMapWheel}
              className="w-full overflow-x-auto overflow-y-hidden pb-6"
            >
              <div className="flex items-start gap-6 min-w-max px-2">
                {levelMap.nodes.map((node) => (
                  <LevelNode
                    key={node.level}
                    node={node}
                    claimingMilestoneId={claimingMilestoneId}
                    onClaimMilestone={openMilestoneClaimModal}
                  />
                ))}

                <Card className="min-w-[320px] max-w-[320px] border-2 border-dashed border-border bg-secondary/50 mb-8">
                  <CardContent className="p-6 text-center">
                    <Lock className="w-8 h-8 mx-auto text-muted-foreground mb-2" />

                    <p className="font-bold">
                      Future levels after Level {levelMap.future_level_limit}{" "}
                      are locked for now.
                    </p>

                    <p className="text-sm text-muted-foreground font-medium mt-1">
                      Reach the next level to unlock one more future level
                      preview.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </section>
        )}
      </main>

      {claimTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <Card className="w-full max-w-lg border-2 border-border bg-card [box-shadow:var(--shadow-brutal)]">
            <CardHeader>
              <CardTitle>
                {successMessage
                  ? successMessage.title
                  : claimTarget.type === "badge"
                  ? "Claim Badge"
                  : "Claim Milestone Reward"}
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              {!successMessage && (
                <>
                  <div className="rounded-xl border-2 border-border bg-secondary p-3">
                    <p className="font-bold">
                      {claimTarget.type === "badge"
                        ? claimTarget.badge.name
                        : claimTarget.milestone.name}
                    </p>

                    <p className="text-sm text-muted-foreground font-medium mt-1">
                      Confirm to claim this reward.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {claimTarget.type === "badge"
                      ? claimTarget.badge.rewards.map((reward) => (
                          <Badge
                            key={reward.id}
                            variant="outline"
                            className="gap-1.5 bg-background"
                          >
                            <BadgeRewardIcon reward={reward} />
                            {formatBadgeReward(reward)}
                          </Badge>
                        ))
                      : claimTarget.milestone.rewards.map((reward) => (
                          <Badge
                            key={reward.id}
                            variant="outline"
                            className="gap-1.5 bg-background"
                          >
                            <RewardIcon reward={reward} />
                            {formatReward(reward)}
                          </Badge>
                        ))}
                  </div>
                </>
              )}

              {successMessage && (
                <div className="rounded-xl border-2 border-success bg-success/10 p-3">
                  <p className="font-bold text-success">
                    {successMessage.message}
                  </p>

                  {(successMessage.rewards || []).length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {successMessage.rewards?.map((reward, index) => (
                        <Badge key={`${reward}-${index}`} variant="outline">
                          {reward}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {claimError && (
                <div className="rounded-xl border-2 border-destructive bg-destructive/10 p-3">
                  <p className="text-sm font-bold text-destructive">
                    {claimError}
                  </p>
                </div>
              )}

              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeClaimModal}
                  disabled={Boolean(claimingMilestoneId || claimingBadgeId)}
                >
                  {successMessage ? "Close" : "Cancel"}
                </Button>

                {!successMessage && (
                  <Button
                    type="button"
                    variant="gradient"
                    onClick={confirmClaim}
                    disabled={Boolean(claimingMilestoneId || claimingBadgeId)}
                  >
                    {claimingMilestoneId || claimingBadgeId
                      ? "Claiming..."
                      : "Confirm Claim"}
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