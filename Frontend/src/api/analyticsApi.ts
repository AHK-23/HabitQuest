import api from "./axios";

export type AnalyticsSummary = {
  completion_rate: number;
  completed_habits: number;
  scheduled_habits: number;
  current_streak: number;
  longest_streak: number;
  xp_this_week: number;
  challenges_completed: number;
  current_level: number;
  total_xp: number;
};

export type WeeklyCompletionItem = {
  date: string;
  day: string;
  scheduled: number;
  completed: number;
  completion_rate: number;
};

export type XpGrowthItem = {
  date: string;
  day: string;
  xp: number;
};

export type CategoryPerformanceItem = {
  category_id: number;
  category: string;
  slug: string;
  icon?: string | null;
  scheduled: number;
  completed: number;
  completion_rate: number;
};

export type HabitInsight = {
  habit_id: number;
  name: string;
  scheduled: number;
  completed: number;
  completion_rate: number;
} | null;

export type StreakHealthItem = {
  id: number;
  label: string;
  streak_type: "global" | "category" | "habit";
  category_id?: number | null;
  current_streak: number;
  longest_streak: number;
  previous_streak: number;
  streak_status: "active" | "broken" | "restored";
  broken_at?: string | null;
  restore_expires_at?: string | null;
  can_restore: boolean;
};

export type AnalyticsInsights = {
  best_habit: HabitInsight;
  weakest_habit: HabitInsight;
  streak_health: StreakHealthItem[];
  smart_feedback: string[];
};

export type MonthlySummary = {
  month: string;
  completed_habits: number;
  xp_earned: number;
  levels_gained: number;
  badges_earned: number;
};

export type AnalyticsResponse = {
  summary: AnalyticsSummary;
  weekly_completion: WeeklyCompletionItem[];
  xp_growth: XpGrowthItem[];
  category_performance: CategoryPerformanceItem[];
  insights: AnalyticsInsights;
  monthly_summary: MonthlySummary;
};

export async function getAnalytics(): Promise<AnalyticsResponse> {
  const response = await api.get<AnalyticsResponse>("/analytics");
  return response.data;
}