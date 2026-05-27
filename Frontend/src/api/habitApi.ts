import api from "./axios";

export type WeekDay =
  | "sunday"
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday";

export type DailyHabitStatus = "pending" | "completed" | "missed" | "forgone";

export interface HabitCategory {
  id: number;
  name: string;
  description?: string | null;
  icon?: string | null;
  is_active?: boolean;
}

export interface Habit {
  id: number;
  category_id: number;
  name: string;
  description?: string | null;
  icon?: string | null;
  habit_type?: "system" | "custom";
  created_by_user_id?: number | null;
  is_active?: boolean;
}

export interface CreateHabitPlanRequest {
  habit_id?: number;
  category_id: number;
  is_custom?: boolean;
  custom_habit_name?: string;
  selected_icon?: string | null;
  selected_days: WeekDay[];
  duration_minutes: number;
  plan_months: number;
}

export interface UserHabitPlan {
  id: number;
  user_id: number;
  habit_id: number;
  category_id: number;
  selected_days: WeekDay[];
  selected_icon?: string | null;
  duration_minutes: number;
  plan_months: number;
  starts_at: string;
  ends_at: string;
  is_active: boolean;
  habit?: Habit;
  category?: HabitCategory;
  created_at?: string;
  updated_at?: string;
}

export interface WeeklyHabitScheduleItem {
  id: number;
  user_id: number;
  user_habit_plan_id: number;
  habit_id: number;
  category_id: number;
  scheduled_date: string;
  duration_minutes: number;
  selected_icon?: string | null;
  status: DailyHabitStatus;
  completed_at?: string | null;
  xp_earned?: number | null;
  habit?: Habit;
  category?: HabitCategory;
  created_at?: string;
  updated_at?: string;
}

export interface WeeklyHabitScheduleResponse {
  week_start: string;
  week_end: string;
  items: WeeklyHabitScheduleItem[];
}

export interface CompleteHabitResponse {
  schedule_item: WeeklyHabitScheduleItem;
  dashboard_stats?: {
    total_xp: number;
    current_level: number;
    rank_title?: string;
    current_level_xp: number;
    xp_to_next_level: number;
    coins: number;
    gems: number;
    login_streak?: number;
    global_streak?: number;
  };
  xp_earned?: number;
  message?: string;
}

export async function getHabitCategories(): Promise<HabitCategory[]> {
  const response = await api.get<HabitCategory[]>("/habit-categories");
  return response.data;
}

export async function getHabitsByCategory(
  categoryId: number
): Promise<Habit[]> {
  const response = await api.get<Habit[]>(
    `/habit-categories/${categoryId}/habits`
  );

  return response.data;
}

export async function createHabitPlan(
  data: CreateHabitPlanRequest
): Promise<UserHabitPlan> {
  const response = await api.post<UserHabitPlan>("/user-habit-plans", data);
  return response.data;
}

export async function getWeeklyHabitSchedule(
  weekStart: string
): Promise<WeeklyHabitScheduleResponse> {
  const response = await api.get<WeeklyHabitScheduleResponse>(
    "/user-habit-schedule/week",
    {
      params: {
        week_start: weekStart,
      },
    }
  );

  return response.data;
}

export async function completeScheduledHabit(
  scheduleItemId: number
): Promise<CompleteHabitResponse> {
  const response = await api.patch<CompleteHabitResponse>(
    `/user-habit-schedule/${scheduleItemId}/complete`
  );

  return response.data;
}
export async function removeScheduledHabit(
  scheduleItemId: number
): Promise<{ message: string; schedule_item_id: number }> {
  const response = await api.delete<{ message: string; schedule_item_id: number }>(
    `/user-habit-schedule/${scheduleItemId}`
  );

  return response.data;
}