import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BookOpen,
  Brain,
  CalendarDays,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Crown,
  Droplets,
  Dumbbell,
  Flame,
  Footprints,
  Gem,
  GraduationCap,
  Guitar,
  HeartPulse,
  Languages,
  MonitorPlay,
  Moon,
  Music,
  Paintbrush,
  Palette,
  PenTool,
  Plus,
  Sparkles,
  Target,
  Trophy,
  Video,
  X,
  Zap,
} from "lucide-react";

import { Header } from "@/components/Header";
import { XPProgressBar } from "@/components/XPProgressBar";
import { LevelBadge } from "@/components/LevelBadge";
import { AddHabitDialog } from "@/components/AddHabitDialog";
import { BillboardCarousel } from "@/components/BillboardCarousel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import {
  completeScheduledHabit,
  getWeeklyHabitSchedule,
  removeScheduledHabit,
  type UserHabitPlan,
  type WeekDay,
  type WeeklyHabitScheduleItem,
} from "@/api/habitApi";

import { getUserDashboardStats } from "@/api/gamificationApi";
import { getLeaderboard, type LeaderboardUser } from "@/api/leaderboardApi";

import {
  completeChallenge,
  getChallenges,
  type Challenge,
} from "@/api/challengeApi";

import type { AuthUser } from "@/types";
import type { UserDashboardStats } from "@/api/gamificationApi";

import {
  calculateCurrentLevelXp,
  calculateLevel,
  getRankTitle,
} from "@/lib/habitquest/level";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

type ActiveXpBooster = {
  id: number;
  inventory_item_id: number | null;
  name: string;
  multiplier: number;
  starts_at: string;
  expires_at: string;
  days_left: number;
  hours_left: number;
};

type ActiveXpBoostersSummary = {
  active_booster_count: number;
  total_multiplier: number;
  boosters: ActiveXpBooster[];
};

type WeeklyScheduleResponseWithBoosters = {
  week_start: string;
  week_end: string;
  active_xp_boosters?: ActiveXpBoostersSummary;
  items: WeeklyHabitScheduleItem[];
};

const ICON_MAP = {
  HeartPulse,
  Dumbbell,
  Footprints,
  Activity,
  Brain,
  Droplets,
  Moon,
  BookOpen,
  Code2,
  Languages,
  GraduationCap,
  MonitorPlay,
  Palette,
  Paintbrush,
  Guitar,
  Music,
  Camera,
  Video,
  PenTool,
  Sparkles,
  Target,
};

function getIconComponent(iconName?: string | null) {
  return ICON_MAP[(iconName || "Target") as keyof typeof ICON_MAP] || Target;
}

function toDateOnly(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getScheduleDateKey(item: WeeklyHabitScheduleItem) {
  return item.scheduled_date.slice(0, 10);
}

function isScheduleToday(item: WeeklyHabitScheduleItem, today: Date) {
  return getScheduleDateKey(item) === toDateOnly(today);
}

function isSchedulePast(item: WeeklyHabitScheduleItem, today: Date) {
  return getScheduleDateKey(item) < toDateOnly(today);
}

function isScheduleFuture(item: WeeklyHabitScheduleItem, today: Date) {
  return getScheduleDateKey(item) > toDateOnly(today);
}

function startOfWeek(date: Date) {
  const result = new Date(date);
  const day = result.getDay();

  result.setDate(result.getDate() - day);
  result.setHours(0, 0, 0, 0);

  return result;
}

function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function addMonths(date: Date, months: number) {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

function formatDisplayDate(date: Date) {
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function formatBoosterTimeLeft(booster: ActiveXpBooster) {
  const daysLeft = Math.floor(Number(booster.days_left || 0));
  const hoursLeft = Math.floor(Number(booster.hours_left || 0));

  if (daysLeft > 0) return `${daysLeft}d left`;
  if (hoursLeft > 0) return `${hoursLeft}h left`;

  return "Ending soon";
}

function getItemStatusClasses(item: WeeklyHabitScheduleItem, today: Date) {
  if (item.status === "completed") {
    return "border-success bg-success/10";
  }

  if (
    item.status === "missed" ||
    item.status === "forgone" ||
    isSchedulePast(item, today)
  ) {
    return "border-destructive bg-destructive/10";
  }

  if (isScheduleToday(item, today)) {
    return "border-primary bg-primary/10";
  }

  if (isScheduleFuture(item, today)) {
    return "border-border bg-card opacity-70";
  }

  return "border-border bg-card";
}

function getStatusBadgeLabel(item: WeeklyHabitScheduleItem, today: Date) {
  if (item.status === "completed") return "Done";

  if (
    item.status === "missed" ||
    item.status === "forgone" ||
    isSchedulePast(item, today)
  ) {
    return "Missed";
  }

  if (isScheduleToday(item, today)) return "Today";

  if (isScheduleFuture(item, today)) return "Upcoming";

  return item.status;
}

function canRemoveScheduleItem(item: WeeklyHabitScheduleItem, today: Date) {
  if (item.status === "completed") return false;
  if (isSchedulePast(item, today)) return false;

  return true;
}

function syncTopScroll(scrollLeft: number) {
  const top = document.getElementById("habit-schedule-top-scroll");
  if (top && top.scrollLeft !== scrollLeft) {
    top.scrollLeft = scrollLeft;
  }
}

function syncBottomScroll(scrollLeft: number) {
  const bottom = document.getElementById("habit-schedule-bottom-scroll");
  if (bottom && bottom.scrollLeft !== scrollLeft) {
    bottom.scrollLeft = scrollLeft;
  }
}

function getChallengeDateKey(challenge: Challenge) {
  return challenge.start_date.slice(0, 10);
}

function isChallengeToday(challenge: Challenge, today: Date) {
  return getChallengeDateKey(challenge) === toDateOnly(today);
}

function isChallengePast(challenge: Challenge, today: Date) {
  return getChallengeDateKey(challenge) < toDateOnly(today);
}

function isChallengeFuture(challenge: Challenge, today: Date) {
  return getChallengeDateKey(challenge) > toDateOnly(today);
}

export default function Index() {
  const storedUser = localStorage.getItem("habitquest_user");

  let authUser: AuthUser | null = null;

  try {
    authUser = storedUser ? JSON.parse(storedUser) : null;
  } catch (error) {
    console.error("Invalid stored user:", error);
    authUser = null;
  }

  const today = useMemo(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  }, []);

  const currentWeekStart = useMemo(() => startOfWeek(today), [today]);

  const minWeekStart = useMemo(
    () => startOfWeek(addMonths(today, -6)),
    [today]
  );

  const maxWeekStart = useMemo(
    () => startOfWeek(addMonths(today, 6)),
    [today]
  );

  const fallbackTotalXp = authUser?.profile?.total_xp || 0;
  const fallbackLevel = calculateLevel(fallbackTotalXp);
  const fallbackCurrentLevelXp = calculateCurrentLevelXp(fallbackTotalXp);
  const fallbackRankTitle = getRankTitle(fallbackLevel);

  const [dashboardStats, setDashboardStats] =
    useState<UserDashboardStats | null>(null);

  const [weekStart, setWeekStart] = useState<Date>(currentWeekStart);

  const [weeklyHabits, setWeeklyHabits] = useState<WeeklyHabitScheduleItem[]>(
    []
  );

  const [joinedChallenges, setJoinedChallenges] = useState<Challenge[]>([]);

  const [activeXpBoosters, setActiveXpBoosters] =
    useState<ActiveXpBoostersSummary | null>(null);

  const [leaderboardTopUsers, setLeaderboardTopUsers] = useState<
    LeaderboardUser[]
  >([]);

  const [leaderboardCurrentUser, setLeaderboardCurrentUser] =
    useState<LeaderboardUser | null>(null);

  const [isAddHabitOpen, setIsAddHabitOpen] = useState(false);
  const [isDashboardLoading, setIsDashboardLoading] = useState(true);

  const [isCompletingHabitId, setIsCompletingHabitId] = useState<number | null>(
    null
  );

  const [isCompletingChallengeId, setIsCompletingChallengeId] = useState<
    number | null
  >(null);

  const [habitToRemove, setHabitToRemove] =
    useState<WeeklyHabitScheduleItem | null>(null);

  const [isRemovingHabitId, setIsRemovingHabitId] = useState<number | null>(
    null
  );

  const [challengeResult, setChallengeResult] = useState<{
    title: string;
    message: string;
    xpEarned?: number;
  } | null>(null);

  const [challengeError, setChallengeError] = useState("");

  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)),
    [weekStart]
  );

  const userStats = {
    level: dashboardStats?.current_level ?? fallbackLevel,
    rankTitle: dashboardStats?.rank_title ?? fallbackRankTitle,
    totalXp: dashboardStats?.total_xp ?? fallbackTotalXp,
    currentXP: dashboardStats?.current_level_xp ?? fallbackCurrentLevelXp,
    maxXP: 1000,
    coins: dashboardStats?.coins ?? authUser?.profile?.coins ?? 0,
    gems: dashboardStats?.gems ?? authUser?.profile?.gems ?? 0,
    loginStreak:
      (dashboardStats as any)?.login_streak ??
      dashboardStats?.global_streak ??
      0,
  };

  const loadDashboardStats = async () => {
    try {
      const statsData = await getUserDashboardStats();
      setDashboardStats(statsData);
    } catch (error) {
      console.error("Failed to load dashboard stats:", error);
      setDashboardStats(null);
    }
  };

  const loadWeeklySchedule = async (targetWeekStart: Date) => {
    try {
      const schedule = (await getWeeklyHabitSchedule(
        toDateOnly(targetWeekStart)
      )) as WeeklyScheduleResponseWithBoosters;

      setWeeklyHabits(schedule.items);
      setActiveXpBoosters(schedule.active_xp_boosters ?? null);
    } catch (error) {
      console.error("Failed to load weekly habit schedule:", error);
      setWeeklyHabits([]);
      setActiveXpBoosters(null);
    }
  };

  const loadJoinedChallenges = async () => {
    try {
      const data = await getChallenges();

      const userChallenges = data.filter(
        (challenge) =>
          challenge.user_participation_status === "joined" ||
          challenge.user_participation_status === "completed"
      );

      setJoinedChallenges(userChallenges);
    } catch (error) {
      console.error("Failed to load joined challenges:", error);
      setJoinedChallenges([]);
    }
  };

  const loadLeaderboard = async () => {
    try {
      const data = await getLeaderboard();
      setLeaderboardTopUsers(data.top_users);
      setLeaderboardCurrentUser(data.current_user ?? null);
    } catch (error) {
      console.error("Failed to load leaderboard:", error);
      setLeaderboardTopUsers([]);
      setLeaderboardCurrentUser(null);
    }
  };

  const loadDashboardData = async () => {
    setIsDashboardLoading(true);

    await Promise.all([
      loadDashboardStats(),
      loadWeeklySchedule(weekStart),
      loadJoinedChallenges(),
      loadLeaderboard(),
    ]);

    setIsDashboardLoading(false);
  };

  useEffect(() => {
    loadDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadWeeklySchedule(weekStart);
    loadJoinedChallenges();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekStart]);

  const handlePreviousWeek = () => {
    const previousWeek = addDays(weekStart, -7);
    if (previousWeek < minWeekStart) return;
    setWeekStart(previousWeek);
  };

  const handleNextWeek = () => {
    const nextWeek = addDays(weekStart, 7);
    if (nextWeek > maxWeekStart) return;
    setWeekStart(nextWeek);
  };

  const handleGoCurrentWeek = () => {
    setWeekStart(currentWeekStart);
  };

  const handleCompleteHabit = async (item: WeeklyHabitScheduleItem) => {
    if (!isScheduleToday(item, today)) {
      setChallengeError("You can only complete habits on their scheduled day.");
      setChallengeResult(null);
      return;
    }

    if (item.status === "completed") return;

    setIsCompletingHabitId(item.id);
    setChallengeError("");
    setChallengeResult(null);

    try {
      const result = await completeScheduledHabit(item.id);

      setWeeklyHabits((prev) =>
        prev.map((habit) =>
          habit.id === item.id ? result.schedule_item : habit
        )
      );

      if (result.dashboard_stats) {
        setDashboardStats((prev) => ({
          user_id: prev?.user_id ?? authUser?.id ?? 0,
          total_xp: result.dashboard_stats?.total_xp ?? prev?.total_xp ?? 0,
          current_level:
            result.dashboard_stats?.current_level ??
            prev?.current_level ??
            1,
          rank_title:
            result.dashboard_stats?.rank_title ?? prev?.rank_title ?? "Novice",
          current_level_xp:
            result.dashboard_stats?.current_level_xp ??
            prev?.current_level_xp ??
            0,
          xp_to_next_level:
            result.dashboard_stats?.xp_to_next_level ??
            prev?.xp_to_next_level ??
            1000,
          coins: result.dashboard_stats?.coins ?? prev?.coins ?? 0,
          gems: result.dashboard_stats?.gems ?? prev?.gems ?? 0,
          global_streak:
            result.dashboard_stats?.global_streak ?? prev?.global_streak ?? 0,
          login_streak:
            result.dashboard_stats?.login_streak ??
            result.dashboard_stats?.global_streak ??
            prev?.login_streak ??
            prev?.global_streak ??
            0,
          longest_streak: prev?.longest_streak ?? 0,
          completed_today: prev?.completed_today ?? 0,
          total_today: prev?.total_today ?? 0,
          badges_count: prev?.badges_count ?? 0,
          inventory_count: prev?.inventory_count ?? 0,
        }));
      } else {
        await loadDashboardStats();
      }

      await loadWeeklySchedule(weekStart);
    } catch (error: any) {
      console.error("Failed to complete habit:", error);
      setChallengeError(
        error?.response?.data?.message ||
          "Failed to complete habit. Please try again."
      );
      setChallengeResult(null);
    } finally {
      setIsCompletingHabitId(null);
    }
  };

  const handleCompleteChallenge = async (challenge: Challenge) => {
    if (!isChallengeToday(challenge, today)) {
      setChallengeError(
        "You can only complete this challenge on its scheduled day."
      );
      setChallengeResult(null);
      return;
    }

    if (challenge.user_participation_status === "completed") return;

    setIsCompletingChallengeId(challenge.id);
    setChallengeError("");
    setChallengeResult(null);

    try {
      const result = await completeChallenge(challenge.id);

      setChallengeResult({
        title: "Challenge Completed",
        message: result.message || "Challenge completed successfully.",
        xpEarned: result.xp_earned,
      });

      await Promise.all([
        loadDashboardStats(),
        loadWeeklySchedule(weekStart),
        loadJoinedChallenges(),
        loadLeaderboard(),
      ]);
    } catch (error: any) {
      console.error("Failed to complete challenge:", error);

      setChallengeError(
        error?.response?.data?.message ||
          error?.response?.data?.errors?.challenge?.[0] ||
          "Failed to complete challenge."
      );
    } finally {
      setIsCompletingChallengeId(null);
    }
  };

  const handleRemoveHabit = async () => {
    if (!habitToRemove) return;

    if (!canRemoveScheduleItem(habitToRemove, today)) {
      setHabitToRemove(null);
      return;
    }

    setIsRemovingHabitId(habitToRemove.id);

    try {
      await removeScheduledHabit(habitToRemove.id);

      setWeeklyHabits((prev) =>
        prev.filter((habit) => habit.id !== habitToRemove.id)
      );

      setHabitToRemove(null);
      await loadWeeklySchedule(weekStart);
    } catch (error) {
      console.error("Failed to remove habit:", error);
    } finally {
      setIsRemovingHabitId(null);
    }
  };

  const handleHabitPlanCreated = async (_plan: UserHabitPlan) => {
    await loadWeeklySchedule(weekStart);
  };

  const habitsByDate = useMemo(() => {
    return weeklyHabits.reduce<Record<string, WeeklyHabitScheduleItem[]>>(
      (grouped, item) => {
        const dateKey = item.scheduled_date.slice(0, 10);

        if (!grouped[dateKey]) {
          grouped[dateKey] = [];
        }

        grouped[dateKey].push(item);
        return grouped;
      },
      {}
    );
  }, [weeklyHabits]);

  const challengesByDate = useMemo(() => {
    return joinedChallenges.reduce<Record<string, Challenge[]>>(
      (grouped, challenge) => {
        const dateKey = challenge.start_date.slice(0, 10);

        if (!grouped[dateKey]) {
          grouped[dateKey] = [];
        }

        grouped[dateKey].push(challenge);
        return grouped;
      },
      {}
    );
  }, [joinedChallenges]);

  const visibleWeekHabitCounts = useMemo(() => {
    const counts: Partial<Record<WeekDay, number>> = {};

    weekDays.forEach((date) => {
      const dateKey = toDateOnly(date);

      const dayName = date
        .toLocaleDateString("en-US", { weekday: "long" })
        .toLowerCase() as WeekDay;

      counts[dayName] = (habitsByDate[dateKey] || []).filter((habit) =>
        ["pending", "completed"].includes(habit.status)
      ).length;
    });

    return counts;
  }, [weekDays, habitsByDate]);

  const currentUserAlreadyInTopTen =
    leaderboardCurrentUser &&
    leaderboardTopUsers.some(
      (user) => user.user_id === leaderboardCurrentUser.user_id
    );

  const canGoPrevious = addDays(weekStart, -7) >= minWeekStart;
  const canGoNext = addDays(weekStart, 7) <= maxWeekStart;

  const weekRangeText = `${formatDisplayDate(weekDays[0])} - ${formatDisplayDate(
    weekDays[6]
  )}`;

  return (
    <div className="min-h-screen bg-background">
      <Header
        userName={authUser?.name || "Player"}
        level={userStats.level}
        streak={userStats.loginStreak}
      />

      <main className="container px-4 py-8">
        <section className="mb-8 animate-fade-in">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-bold">
                Welcome back, {authUser?.name || "Player"}!{" "}
                <span className="text-primary">Keep your habits moving.</span>
              </h1>

              <p className="text-muted-foreground mt-2 font-medium">
                Check today’s habits, complete joined challenges, and keep your
                streak alive.
              </p>

              {isDashboardLoading && (
                <p className="text-sm text-muted-foreground mt-1 font-bold">
                  Loading dashboard data...
                </p>
              )}
            </div>

            <div className="flex items-center gap-3">
              <LevelBadge level={userStats.level} />

              <div className="rounded-xl border-2 border-border bg-card px-4 py-2 [box-shadow:var(--shadow-brutal-sm)]">
                <div className="flex items-center gap-2 font-display text-xl font-bold">
                  <span>{userStats.loginStreak}</span>
                  <Flame className="w-5 h-5 text-streak" />
                </div>

                <p className="text-xs text-muted-foreground font-bold">
                  Login streak
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 max-w-xl">
            <XPProgressBar currentXP={userStats.currentXP} maxXP={1000} />

            <p className="text-sm text-muted-foreground font-bold mt-2">
              Level {userStats.level} • {userStats.rankTitle} •{" "}
              {userStats.currentXP}/1000 XP
            </p>
          </div>
        </section>

        <section className="mb-8">
          <BillboardCarousel />
        </section>

        <section className="mb-8">
          <Button
            type="button"
            variant="gradient"
            onClick={() => setIsAddHabitOpen(true)}
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Habit
          </Button>
        </section>

        {activeXpBoosters && activeXpBoosters.active_booster_count > 0 && (
          <section className="mb-8">
            <Card className="border-2 border-primary bg-primary/10 [box-shadow:var(--shadow-brutal-sm)]">
              <CardContent className="p-4">
                <p className="font-bold flex items-center gap-2">
                  <Zap className="w-5 h-5 text-primary" />
                  Active XP Boosters
                </p>

                <p className="text-sm text-muted-foreground font-medium mt-1">
                  Total multiplier: {activeXpBoosters.total_multiplier}x
                </p>

                <div className="flex flex-wrap gap-2 mt-3">
                  {activeXpBoosters.boosters.map((booster) => (
                    <Badge
                      key={booster.id}
                      variant="outline"
                      className="bg-background"
                    >
                      {booster.name} • {booster.multiplier}x •{" "}
                      {formatBoosterTimeLeft(booster)}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>
        )}

        <section className="grid xl:grid-cols-3 gap-8">
          <Card className="xl:col-span-2">
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarDays className="w-5 h-5" />
                    Weekly Habit Schedule
                  </CardTitle>

                  <p className="font-display text-2xl md:text-3xl font-bold text-primary mt-2">
                    {weekRangeText}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={handlePreviousWeek}
                    disabled={!canGoPrevious}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleGoCurrentWeek}
                  >
                    Current Week
                  </Button>

                  <Button
                    size="icon"
                    variant="outline"
                    onClick={handleNextWeek}
                    disabled={!canGoNext}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              <div
                id="habit-schedule-top-scroll"
                className="w-full max-w-full overflow-x-auto overflow-y-hidden mb-3"
                onScroll={(e) => syncBottomScroll(e.currentTarget.scrollLeft)}
              >
                <div className="h-3 min-w-[980px]" />
              </div>

              <div
                id="habit-schedule-bottom-scroll"
                className="w-full max-w-full overflow-x-auto overflow-y-hidden pb-3"
                onScroll={(e) => syncTopScroll(e.currentTarget.scrollLeft)}
              >
                <div className="grid grid-cols-7 gap-3 min-w-[980px]">
                  {weekDays.map((date) => {
                    const dateKey = toDateOnly(date);
                    const dayChallenges = challengesByDate[dateKey] || [];

                    const dayHabits = [
                      ...(habitsByDate[dateKey] || []),
                    ].sort((a, b) => {
                      const aDone = a.status === "completed" ? 1 : 0;
                      const bDone = b.status === "completed" ? 1 : 0;
                      return aDone - bDone;
                    });

                    const isToday = dateKey === toDateOnly(today);

                    return (
                      <div
                        key={dateKey}
                        className={`rounded-xl border-2 p-2 min-h-48 min-w-0 ${
                          isToday
                            ? "border-primary bg-primary/10 [box-shadow:var(--shadow-brutal-sm)]"
                            : "border-border bg-secondary"
                        }`}
                      >
                        <div className="mb-3">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-display font-bold">
                              {DAY_LABELS[date.getDay()]}
                            </p>

                            {isToday && (
                              <Badge className="bg-primary text-primary-foreground border-2 border-border text-[10px] px-2 py-0.5">
                                Today
                              </Badge>
                            )}
                          </div>

                          <p className="text-xs text-muted-foreground font-bold">
                            {formatDisplayDate(date)}
                          </p>

                          <p className="text-[11px] text-muted-foreground font-bold mt-1">
                            {dayHabits.length}/5 habits •{" "}
                            {dayChallenges.length} challenges
                          </p>
                        </div>

                        <div className="space-y-2">
                          {dayHabits.length === 0 &&
                            dayChallenges.length === 0 && (
                              <p className="text-xs text-muted-foreground font-medium">
                                No habits or challenges scheduled.
                              </p>
                            )}

                          {dayHabits.map((item) => {
                            const canComplete =
                              isScheduleToday(item, today) &&
                              item.status !== "completed";

                            const isCompleted = item.status === "completed";

                            const isMissed =
                              !isScheduleToday(item, today) &&
                              (item.status === "missed" ||
                                item.status === "forgone" ||
                                isSchedulePast(item, today));

                            const HabitIcon = getIconComponent(
                              item.selected_icon || item.habit?.icon
                            );

                            return (
                              <div
                                key={item.id}
                                className={`relative rounded-lg border-2 p-2 w-full min-w-0 overflow-visible ${getItemStatusClasses(
                                  item,
                                  today
                                )}`}
                              >
                                {canRemoveScheduleItem(item, today) && (
                                  <button
                                    type="button"
                                    title="Remove habit"
                                    disabled={isRemovingHabitId === item.id}
                                    onClick={() => setHabitToRemove(item)}
                                    className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-destructive bg-destructive text-white transition hover:scale-105 disabled:opacity-50"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                )}

                                <p className="text-sm font-bold flex items-start gap-1.5 leading-snug min-w-0 pr-6">
                                  <HabitIcon className="w-4 h-4 shrink-0 mt-0.5" />

                                  <span className="block min-w-0 whitespace-normal break-words leading-tight">
                                    {item.habit?.name || "Habit"}
                                  </span>
                                </p>

                                <p className="text-xs text-muted-foreground font-medium mt-1">
                                  {item.duration_minutes} min
                                </p>

                                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                                  <Badge
                                    variant="outline"
                                    className={`text-[10px] px-1.5 py-0.5 leading-none max-w-full ${
                                      isCompleted
                                        ? "bg-success text-white border-success"
                                        : isMissed
                                        ? "bg-destructive text-white border-destructive"
                                        : "bg-card"
                                    }`}
                                  >
                                    {getStatusBadgeLabel(item, today)}
                                  </Badge>

                                  {item.xp_earned ? (
                                    <Badge
                                      variant="outline"
                                      className="text-[10px] px-2 py-0.5 bg-card max-w-full"
                                    >
                                      +{item.xp_earned} XP
                                    </Badge>
                                  ) : null}
                                </div>

                                {canComplete && (
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="gradient"
                                    className="w-full mt-2 h-8 text-xs"
                                    disabled={isCompletingHabitId === item.id}
                                    onClick={() => handleCompleteHabit(item)}
                                  >
                                    {isCompletingHabitId === item.id ? (
                                      "Completing..."
                                    ) : (
                                      <>
                                        Done{" "}
                                        <Check className="w-3.5 h-3.5 ml-1" />
                                      </>
                                    )}
                                  </Button>
                                )}
                              </div>
                            );
                          })}

                          {dayChallenges.map((challenge) => {
                            const isCompleted =
                              challenge.user_participation_status ===
                              "completed";

                            const isTodayChallenge = isChallengeToday(
                              challenge,
                              today
                            );

                            const isPastChallenge = isChallengePast(
                              challenge,
                              today
                            );

                            const isFutureChallenge = isChallengeFuture(
                              challenge,
                              today
                            );

                            const canCompleteChallenge =
                              isTodayChallenge && !isCompleted;

                            return (
                              <div
                                key={`challenge-${challenge.id}`}
                                className={`relative rounded-lg border-2 p-2 w-full min-w-0 overflow-visible ${
                                  isCompleted
                                    ? "border-success bg-success/10"
                                    : isTodayChallenge
                                    ? "border-warning bg-warning/10"
                                    : isPastChallenge
                                    ? "border-destructive bg-destructive/10"
                                    : isFutureChallenge
                                    ? "border-border bg-card opacity-70"
                                    : "border-border bg-card"
                                }`}
                              >
                                <p className="text-sm font-bold flex items-start gap-1.5 leading-snug min-w-0">
                                  <Trophy className="w-4 h-4 shrink-0 mt-0.5 text-warning" />

                                  <span className="block min-w-0 whitespace-normal break-words leading-tight">
                                    {challenge.title}
                                  </span>
                                </p>

                                <p className="text-xs text-muted-foreground font-medium mt-1 line-clamp-2">
                                  {challenge.description}
                                </p>

                                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                                  <Badge
                                    variant="outline"
                                    className={`text-[10px] px-1.5 py-0.5 leading-none max-w-full ${
                                      isCompleted
                                        ? "bg-success text-white border-success"
                                        : isTodayChallenge
                                        ? "bg-warning text-warning-foreground border-warning"
                                        : isPastChallenge
                                        ? "bg-destructive text-white border-destructive"
                                        : "bg-card"
                                    }`}
                                  >
                                    {isCompleted
                                      ? "Done"
                                      : isTodayChallenge
                                      ? "Today"
                                      : isPastChallenge
                                      ? "Missed"
                                      : "Upcoming"}
                                  </Badge>

                                  <Badge
                                    variant="outline"
                                    className="text-[10px] px-2 py-0.5 bg-card max-w-full"
                                  >
                                    <Zap className="w-3 h-3 mr-1" />+
                                    {challenge.xp_reward || 500} XP
                                  </Badge>

                                  <Badge
                                    variant="outline"
                                    className="text-[10px] px-2 py-0.5 bg-card max-w-full"
                                  >
                                    <Gem className="w-3 h-3 mr-1" />
                                    Challenge
                                  </Badge>
                                </div>

                                {canCompleteChallenge && (
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="gradient"
                                    className="w-full mt-2 h-8 text-xs"
                                    disabled={
                                      isCompletingChallengeId === challenge.id
                                    }
                                    onClick={() =>
                                      handleCompleteChallenge(challenge)
                                    }
                                  >
                                    {isCompletingChallengeId ===
                                    challenge.id ? (
                                      "Completing..."
                                    ) : (
                                      <>
                                        Done{" "}
                                        <Check className="w-3.5 h-3.5 ml-1" />
                                      </>
                                    )}
                                  </Button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <p className="text-xs text-muted-foreground font-bold mt-4">
                Maximum 5 scheduled habits per day. Future habits are view-only.
                Joined challenges appear on their scheduled day and can only be
                completed on that day.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                Leaderboard
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3">
              {leaderboardTopUsers.length === 0 && (
                <p className="text-muted-foreground font-medium">
                  Leaderboard data is not available yet.
                </p>
              )}

              {leaderboardTopUsers.slice(0, 10).map((user) => {
                const isCurrentUser = user.user_id === authUser?.id;

                return (
                  <div
                    key={user.user_id}
                    className={`rounded-xl border-2 p-3 flex items-center justify-between gap-3 ${
                      isCurrentUser
                        ? "border-primary bg-primary/10 [box-shadow:var(--shadow-brutal-sm)]"
                        : "border-border bg-secondary"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg border-2 border-border bg-card flex items-center justify-center font-bold shrink-0">
                        {user.rank}
                      </div>

                      <div>
                        <p className="font-bold">
                          {user.name}
                          {isCurrentUser && (
                            <span className="ml-2 text-xs text-primary font-bold">
                              You
                            </span>
                          )}
                        </p>

                        <p className="text-xs text-muted-foreground font-medium">
                          Level {user.current_level} •{" "}
                          {user.total_xp.toLocaleString()} XP
                        </p>
                      </div>
                    </div>

                    {user.rank === 1 && <Crown className="w-5 h-5 text-gold" />}
                  </div>
                );
              })}

              {leaderboardCurrentUser && !currentUserAlreadyInTopTen && (
                <>
                  <div className="relative h-10 overflow-hidden rounded-xl">
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-muted to-background" />
                  </div>

                  <div className="rounded-xl border-2 border-primary bg-primary/10 p-3 flex items-center justify-between gap-3 [box-shadow:var(--shadow-brutal-sm)]">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg border-2 border-border bg-card flex items-center justify-center font-bold shrink-0">
                        {leaderboardCurrentUser.rank}
                      </div>

                      <div>
                        <p className="font-bold">
                          {leaderboardCurrentUser.name}{" "}
                          <span className="text-xs text-primary font-bold">
                            You
                          </span>
                        </p>

                        <p className="text-xs text-muted-foreground font-medium">
                          Level {leaderboardCurrentUser.current_level} •{" "}
                          {leaderboardCurrentUser.total_xp.toLocaleString()} XP
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </section>
      </main>

      {(challengeResult || challengeError) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <Card className="w-full max-w-md border-2 border-border bg-card [box-shadow:var(--shadow-brutal)]">
            <CardHeader>
              <CardTitle>
                {challengeResult ? challengeResult.title : "Action Error"}
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              {challengeResult && (
                <div className="rounded-xl border-2 border-success bg-success/10 p-3">
                  <p className="font-bold text-success">
                    {challengeResult.message}
                  </p>

                  {challengeResult.xpEarned ? (
                    <Badge variant="outline" className="mt-3 bg-background">
                      +{challengeResult.xpEarned} XP
                    </Badge>
                  ) : null}
                </div>
              )}

              {challengeError && (
                <div className="rounded-xl border-2 border-destructive bg-destructive/10 p-3">
                  <p className="font-bold text-destructive">
                    {challengeError}
                  </p>
                </div>
              )}

              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setChallengeResult(null);
                    setChallengeError("");
                  }}
                >
                  Close
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {habitToRemove && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <Card className="w-full max-w-md border-2 border-border bg-card [box-shadow:var(--shadow-brutal)]">
            <CardHeader>
              <CardTitle>Remove Scheduled Habit</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="rounded-xl border-2 border-destructive bg-destructive/10 p-3">
                <p className="font-bold text-destructive">
                  Are you sure you want to remove this scheduled habit?
                </p>

                <p className="text-sm text-muted-foreground font-medium mt-1">
                  {habitToRemove.habit?.name || "Habit"}
                </p>
              </div>

              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  disabled={Boolean(isRemovingHabitId)}
                  onClick={() => setHabitToRemove(null)}
                >
                  Cancel
                </Button>

                <Button
                  type="button"
                  variant="destructive"
                  disabled={Boolean(isRemovingHabitId)}
                  onClick={handleRemoveHabit}
                >
                  {isRemovingHabitId ? "Removing..." : "Remove"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <AddHabitDialog
        open={isAddHabitOpen}
        onOpenChange={setIsAddHabitOpen}
        onHabitPlanCreated={handleHabitPlanCreated}
        visibleWeekHabitCounts={visibleWeekHabitCounts}
      />
    </div>
  );
}