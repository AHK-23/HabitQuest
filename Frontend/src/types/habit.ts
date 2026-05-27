export type HabitCategoryName = "Health" | "Education" | "Creative";

export type HabitType = "system" | "custom";

export type DailyHabitStatus = "pending" | "completed" | "incomplete";

export interface HabitCategory {
  id: number;
  name: HabitCategoryName;
  description?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Habit {
  id: number;
  category_id: number;
  name: string;
  description?: string | null;
  icon?: string | null;
  habit_type: HabitType;
  created_by_user_id?: number | null;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface UserDailyHabit {
  id: number;
  user_id: number;
  category_id: number;
  habit_id: number;
  habit_date: string;
  duration_minutes: number;
  status: DailyHabitStatus;
  habit?: Habit;
  category?: HabitCategory;
  created_at?: string;
  updated_at?: string;
}

export interface HabitCompletion {
  id: number;
  user_id: number;
  user_daily_habit_id: number;
  completed_at?: string | null;
  status: DailyHabitStatus;
  xp_earned: number;
  created_at?: string;
  updated_at?: string;
}

export interface CreateDailyHabitRequest {
  category_id: number;
  habit_id: number;
  habit_date: string;
  duration_minutes: number;
}

export interface CreateCustomHabitRequest {
  category_id: number;
  name: string;
  description?: string;
  icon?: string;
}

export interface UpdateDailyHabitStatusRequest {
  status: DailyHabitStatus;
}