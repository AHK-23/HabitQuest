<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $today = Carbon::today();
        $weekStart = $today->copy()->startOfWeek(Carbon::MONDAY);
        $weekEnd = $today->copy()->endOfWeek(Carbon::SUNDAY);

        $monthStart = $today->copy()->startOfMonth();
        $monthEnd = $today->copy()->endOfMonth();

        $last7Start = $today->copy()->subDays(6);
        $last30Start = $today->copy()->subDays(29);

        $profile = DB::table('user_profiles')
            ->where('user_id', $user->id)
            ->first();

        $scheduledThisWeek = DB::table('user_habit_schedule_items')
            ->where('user_id', $user->id)
            ->whereBetween('scheduled_date', [
                $weekStart->toDateString(),
                $weekEnd->toDateString(),
            ])
            ->whereNotIn('status', ['removed', 'forgone'])
            ->count();

        $completedThisWeek = DB::table('user_habit_schedule_items')
            ->where('user_id', $user->id)
            ->whereBetween('scheduled_date', [
                $weekStart->toDateString(),
                $weekEnd->toDateString(),
            ])
            ->where('status', 'completed')
            ->count();

        $completionRate = $scheduledThisWeek > 0
            ? round(($completedThisWeek / $scheduledThisWeek) * 100, 1)
            : 0;

        $xpThisWeek = (int) DB::table('xp_transactions')
            ->where('user_id', $user->id)
            ->whereBetween('created_at', [
                $weekStart->copy()->startOfDay(),
                $weekEnd->copy()->endOfDay(),
            ])
            ->sum('amount');

        $challengesCompleted = DB::table('challenge_participants')
            ->where('user_id', $user->id)
            ->where('status', 'completed')
            ->count();

        $globalStreak = DB::table('user_streaks')
            ->where('user_id', $user->id)
            ->where('streak_type', 'global')
            ->first();

        $currentStreak = (int) ($globalStreak->current_streak ?? 0);
        $longestStreak = (int) ($globalStreak->longest_streak ?? 0);

        return response()->json([
            'summary' => [
                'completion_rate' => $completionRate,
                'completed_habits' => (int) $completedThisWeek,
                'scheduled_habits' => (int) $scheduledThisWeek,
                'current_streak' => $currentStreak,
                'longest_streak' => $longestStreak,
                'xp_this_week' => $xpThisWeek,
                'challenges_completed' => (int) $challengesCompleted,
                'current_level' => (int) ($profile->current_level ?? 1),
                'total_xp' => (int) ($profile->total_xp ?? 0),
            ],

            'weekly_completion' => $this->getWeeklyCompletion(
                userId: $user->id,
                weekStart: $weekStart,
                weekEnd: $weekEnd
            ),

            'xp_growth' => $this->getXpGrowth(
                userId: $user->id,
                startDate: $last7Start,
                endDate: $today
            ),

            'category_performance' => $this->getCategoryPerformance(
                userId: $user->id,
                startDate: $weekStart,
                endDate: $weekEnd
            ),

            'insights' => [
                'best_habit' => $this->getHabitPerformance($user->id, $weekStart, $weekEnd, 'best'),
                'weakest_habit' => $this->getHabitPerformance($user->id, $weekStart, $weekEnd, 'weakest'),
                'streak_health' => $this->getStreakHealth($user->id),
                'smart_feedback' => $this->getSmartFeedback(
                    userId: $user->id,
                    completionRate: $completionRate,
                    completedThisWeek: (int) $completedThisWeek,
                    scheduledThisWeek: (int) $scheduledThisWeek,
                    xpThisWeek: $xpThisWeek,
                    currentStreak: $currentStreak,
                    weekStart: $weekStart,
                    weekEnd: $weekEnd
                ),
            ],

            'monthly_summary' => $this->getMonthlySummary(
                userId: $user->id,
                monthStart: $monthStart,
                monthEnd: $monthEnd,
                profile: $profile
            ),
        ]);
    }

    private function getWeeklyCompletion(int $userId, Carbon $weekStart, Carbon $weekEnd): array
    {
        $rows = DB::table('user_habit_schedule_items')
            ->where('user_id', $userId)
            ->whereBetween('scheduled_date', [
                $weekStart->toDateString(),
                $weekEnd->toDateString(),
            ])
            ->whereNotIn('status', ['removed', 'forgone'])
            ->select(
                'scheduled_date',
                DB::raw('COUNT(*) as scheduled'),
                DB::raw("SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed")
            )
            ->groupBy('scheduled_date')
            ->get()
            ->keyBy('scheduled_date');

        $data = [];

        for ($date = $weekStart->copy(); $date->lte($weekEnd); $date->addDay()) {
            $dateString = $date->toDateString();
            $row = $rows->get($dateString);

            $scheduled = (int) ($row->scheduled ?? 0);
            $completed = (int) ($row->completed ?? 0);

            $data[] = [
                'date' => $dateString,
                'day' => $date->format('D'),
                'scheduled' => $scheduled,
                'completed' => $completed,
                'completion_rate' => $scheduled > 0
                    ? round(($completed / $scheduled) * 100, 1)
                    : 0,
            ];
        }

        return $data;
    }

    private function getXpGrowth(int $userId, Carbon $startDate, Carbon $endDate): array
    {
        $rows = DB::table('xp_transactions')
            ->where('user_id', $userId)
            ->whereBetween('created_at', [
                $startDate->copy()->startOfDay(),
                $endDate->copy()->endOfDay(),
            ])
            ->select(
                DB::raw('DATE(created_at) as xp_date'),
                DB::raw('SUM(amount) as xp')
            )
            ->groupBy(DB::raw('DATE(created_at)'))
            ->get()
            ->keyBy('xp_date');

        $data = [];

        for ($date = $startDate->copy(); $date->lte($endDate); $date->addDay()) {
            $dateString = $date->toDateString();
            $row = $rows->get($dateString);

            $data[] = [
                'date' => $dateString,
                'day' => $date->format('D'),
                'xp' => (int) ($row->xp ?? 0),
            ];
        }

        return $data;
    }

    private function getCategoryPerformance(int $userId, Carbon $startDate, Carbon $endDate): array
    {
        $categories = DB::table('habit_categories')
            ->where('is_active', 1)
            ->select('id', 'name', 'slug', 'icon')
            ->orderBy('id')
            ->get();

        $rows = DB::table('user_habit_schedule_items')
            ->where('user_id', $userId)
            ->whereBetween('scheduled_date', [
                $startDate->toDateString(),
                $endDate->toDateString(),
            ])
            ->whereNotIn('status', ['removed', 'forgone'])
            ->select(
                'category_id',
                DB::raw('COUNT(*) as scheduled'),
                DB::raw("SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed")
            )
            ->groupBy('category_id')
            ->get()
            ->keyBy('category_id');

        return $categories->map(function ($category) use ($rows) {
            $row = $rows->get($category->id);

            $scheduled = (int) ($row->scheduled ?? 0);
            $completed = (int) ($row->completed ?? 0);

            return [
                'category_id' => (int) $category->id,
                'category' => $category->name,
                'slug' => $category->slug,
                'icon' => $category->icon,
                'scheduled' => $scheduled,
                'completed' => $completed,
                'completion_rate' => $scheduled > 0
                    ? round(($completed / $scheduled) * 100, 1)
                    : 0,
            ];
        })->values()->toArray();
    }

    private function getHabitPerformance(
        int $userId,
        Carbon $startDate,
        Carbon $endDate,
        string $mode
    ): ?array {
        $rows = DB::table('user_habit_schedule_items')
            ->join('habits', 'user_habit_schedule_items.habit_id', '=', 'habits.id')
            ->where('user_habit_schedule_items.user_id', $userId)
            ->whereBetween('user_habit_schedule_items.scheduled_date', [
                $startDate->toDateString(),
                $endDate->toDateString(),
            ])
            ->whereNotIn('user_habit_schedule_items.status', ['removed', 'forgone'])
            ->select(
                'habits.id',
                'habits.name',
                DB::raw('COUNT(*) as scheduled'),
                DB::raw("SUM(CASE WHEN user_habit_schedule_items.status = 'completed' THEN 1 ELSE 0 END) as completed")
            )
            ->groupBy('habits.id', 'habits.name')
            ->havingRaw('COUNT(*) > 0')
            ->get()
            ->map(function ($habit) {
                $scheduled = (int) $habit->scheduled;
                $completed = (int) $habit->completed;

                return [
                    'habit_id' => (int) $habit->id,
                    'name' => $habit->name,
                    'scheduled' => $scheduled,
                    'completed' => $completed,
                    'completion_rate' => $scheduled > 0
                        ? round(($completed / $scheduled) * 100, 1)
                        : 0,
                ];
            });

        if ($rows->isEmpty()) {
            return null;
        }

        if ($mode === 'best') {
            return $rows
                ->sortByDesc('completion_rate')
                ->sortByDesc('completed')
                ->first();
        }

        return $rows
            ->sortBy('completion_rate')
            ->sortByDesc('scheduled')
            ->first();
    }

    private function getStreakHealth(int $userId): array
    {
        $streaks = DB::table('user_streaks')
            ->leftJoin('habit_categories', 'user_streaks.category_id', '=', 'habit_categories.id')
            ->where('user_streaks.user_id', $userId)
            ->whereIn('user_streaks.streak_type', ['global', 'category'])
            ->select(
                'user_streaks.id',
                'user_streaks.streak_type',
                'user_streaks.category_id',
                'habit_categories.name as category_name',
                'user_streaks.current_streak',
                'user_streaks.longest_streak',
                'user_streaks.previous_streak',
                'user_streaks.streak_status',
                'user_streaks.broken_at',
                'user_streaks.restore_expires_at'
            )
            ->orderBy('user_streaks.streak_type')
            ->orderBy('habit_categories.id')
            ->get();

        return $streaks->map(function ($streak) {
            $label = $streak->streak_type === 'global'
                ? 'Global streak'
                : (($streak->category_name ?: 'Category') . ' streak');

            return [
                'id' => (int) $streak->id,
                'label' => $label,
                'streak_type' => $streak->streak_type,
                'category_id' => $streak->category_id ? (int) $streak->category_id : null,
                'current_streak' => (int) $streak->current_streak,
                'longest_streak' => (int) $streak->longest_streak,
                'previous_streak' => (int) $streak->previous_streak,
                'streak_status' => $streak->streak_status,
                'broken_at' => $streak->broken_at,
                'restore_expires_at' => $streak->restore_expires_at,
                'can_restore' => $streak->streak_status === 'broken'
                    && $streak->restore_expires_at
                    && Carbon::parse($streak->restore_expires_at)->gte(now()),
            ];
        })->values()->toArray();
    }

    private function getSmartFeedback(
        int $userId,
        float $completionRate,
        int $completedThisWeek,
        int $scheduledThisWeek,
        int $xpThisWeek,
        int $currentStreak,
        Carbon $weekStart,
        Carbon $weekEnd
    ): array {
        $feedback = [];

        if ($scheduledThisWeek === 0) {
            $feedback[] = 'You have no scheduled habits this week. Add at least one habit to start tracking progress.';
            return $feedback;
        }

        if ($completionRate >= 85) {
            $feedback[] = 'Excellent consistency this week. Keep your routine stable and avoid adding too many habits at once.';
        } elseif ($completionRate >= 60) {
            $feedback[] = 'Good progress this week. Try to push your completion rate above 80% for stronger consistency.';
        } else {
            $feedback[] = 'Your completion rate is low this week. Try reducing habit duration or focusing on fewer habits first.';
        }

        if ($currentStreak >= 7) {
            $feedback[] = "Strong streak. You have maintained a {$currentStreak}-day streak.";
        } elseif ($currentStreak > 0) {
            $feedback[] = "Your current streak is {$currentStreak} day(s). Complete today’s habits to protect it.";
        } else {
            $feedback[] = 'You do not have an active streak yet. Complete one habit today to start a new streak.';
        }

        if ($xpThisWeek >= 1000) {
            $feedback[] = 'You earned a strong amount of XP this week. You are progressing toward your next level quickly.';
        } elseif ($xpThisWeek > 0) {
            $feedback[] = 'You earned XP this week. Complete more scheduled habits to speed up your level progress.';
        } else {
            $feedback[] = 'No XP earned this week yet. Completing even one habit will start your weekly progress.';
        }

        $weakCategory = collect($this->getCategoryPerformance($userId, $weekStart, $weekEnd))
            ->filter(fn ($category) => $category['scheduled'] > 0)
            ->sortBy('completion_rate')
            ->first();

        if ($weakCategory && $weakCategory['completion_rate'] < 60) {
            $feedback[] = "Your {$weakCategory['category']} habits need attention. Try choosing shorter durations for this category.";
        }

        return $feedback;
    }

    private function getMonthlySummary(int $userId, Carbon $monthStart, Carbon $monthEnd, ?object $profile): array
    {
        $completedHabits = DB::table('user_habit_schedule_items')
            ->where('user_id', $userId)
            ->whereBetween('scheduled_date', [
                $monthStart->toDateString(),
                $monthEnd->toDateString(),
            ])
            ->where('status', 'completed')
            ->count();

        $xpEarned = (int) DB::table('xp_transactions')
            ->where('user_id', $userId)
            ->whereBetween('created_at', [
                $monthStart->copy()->startOfDay(),
                $monthEnd->copy()->endOfDay(),
            ])
            ->sum('amount');

        $badgesEarned = DB::table('user_badges')
            ->where('user_id', $userId)
            ->whereBetween('earned_at', [
                $monthStart->copy()->startOfDay(),
                $monthEnd->copy()->endOfDay(),
            ])
            ->count();

        $currentTotalXp = (int) ($profile->total_xp ?? 0);
        $estimatedMonthStartXp = max(0, $currentTotalXp - $xpEarned);

        $currentLevel = intdiv($currentTotalXp, 1000) + 1;
        $estimatedStartLevel = intdiv($estimatedMonthStartXp, 1000) + 1;

        return [
            'month' => $monthStart->format('F Y'),
            'completed_habits' => (int) $completedHabits,
            'xp_earned' => $xpEarned,
            'levels_gained' => max(0, $currentLevel - $estimatedStartLevel),
            'badges_earned' => (int) $badgesEarned,
        ];
    }
}