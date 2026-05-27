<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\GamificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class HabitPlanController extends Controller
{
    private array $allowedDays = [
        'sunday',
        'monday',
        'tuesday',
        'wednesday',
        'thursday',
        'friday',
        'saturday',
    ];

    private array $allowedIcons = [
        'HeartPulse',
        'Dumbbell',
        'Footprints',
        'Activity',
        'Brain',
        'Droplets',
        'Moon',
        'BookOpen',
        'Code2',
        'Languages',
        'GraduationCap',
        'MonitorPlay',
        'Palette',
        'Paintbrush',
        'Guitar',
        'Music',
        'Camera',
        'Video',
        'PenTool',
        'Sparkles',
        'Target',
    ];

    public function store(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'habit_id' => ['nullable', 'integer', 'exists:habits,id'],
            'category_id' => ['required', 'integer', 'exists:habit_categories,id'],

            'is_custom' => ['nullable', 'boolean'],
            'custom_habit_name' => ['nullable', 'string', 'max:150'],

            'selected_icon' => ['nullable', 'string', 'max:50'],

            'selected_days' => ['required', 'array', 'min:1'],
            'selected_days.*' => ['required', 'string'],

            'duration_minutes' => ['required', 'integer', 'min:30', 'max:180'],
            'plan_months' => ['required', 'integer', 'min:1', 'max:36'],
        ]);

        $selectedDays = array_values(array_unique(array_map(
            fn ($day) => strtolower($day),
            $validated['selected_days']
        )));

        foreach ($selectedDays as $day) {
            if (! in_array($day, $this->allowedDays, true)) {
                throw ValidationException::withMessages([
                    'selected_days' => ['Invalid day selected: ' . $day],
                ]);
            }
        }

        $selectedIcon = $validated['selected_icon'] ?? null;

        if ($selectedIcon && ! in_array($selectedIcon, $this->allowedIcons, true)) {
            throw ValidationException::withMessages([
                'selected_icon' => ['Invalid icon selected.'],
            ]);
        }

        $startsAt = Carbon::today();
        $endsAt = Carbon::today()
            ->addMonths((int) $validated['plan_months'])
            ->subDay();

        $this->validateDailyHabitLimit(
            userId: $user->id,
            selectedDays: $selectedDays,
            startsAt: $startsAt,
            endsAt: $endsAt
        );

        $planId = DB::transaction(function () use (
            $user,
            $validated,
            $selectedDays,
            $selectedIcon,
            $startsAt,
            $endsAt
        ) {
            $habitId = null;

            if (! empty($validated['is_custom'])) {
                if (empty($validated['custom_habit_name'])) {
                    throw ValidationException::withMessages([
                        'custom_habit_name' => ['Custom habit name is required.'],
                    ]);
                }

                $customHabitName = trim($validated['custom_habit_name']);
                $customHabitSlug = $this->generateUniqueHabitSlug($customHabitName, $user->id);

                $habitId = DB::table('habits')->insertGetId([
                    'category_id' => $validated['category_id'],
                    'name' => $customHabitName,
                    'slug' => $customHabitSlug,
                    'description' => 'Custom habit created by user.',
                    'icon' => $selectedIcon ?: $this->getDefaultIconForCategory((int) $validated['category_id']),
                    'habit_type' => 'custom',
                    'created_by_user_id' => $user->id,
                    'is_active' => 1,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            } else {
                if (empty($validated['habit_id'])) {
                    throw ValidationException::withMessages([
                        'habit_id' => ['Please select a habit.'],
                    ]);
                }

                $habit = DB::table('habits')
                    ->where('id', $validated['habit_id'])
                    ->first();

                if (! $habit) {
                    abort(404, 'Habit not found.');
                }

                if ((int) $habit->category_id !== (int) $validated['category_id']) {
                    throw ValidationException::withMessages([
                        'habit_id' => ['This habit does not belong to the selected category.'],
                    ]);
                }

                if (
                    isset($habit->habit_type) &&
                    $habit->habit_type === 'custom' &&
                    (int) $habit->created_by_user_id !== (int) $user->id
                ) {
                    throw ValidationException::withMessages([
                        'habit_id' => ['You cannot use another user custom habit.'],
                    ]);
                }

                $habitId = (int) $validated['habit_id'];

                if (! $selectedIcon) {
                    $selectedIcon = $habit->icon ?: $this->getDefaultIconForCategory((int) $validated['category_id']);
                }
            }

            $planId = DB::table('user_habit_plans')->insertGetId([
                'user_id' => $user->id,
                'habit_id' => $habitId,
                'category_id' => $validated['category_id'],
                'selected_days' => json_encode($selectedDays),
                'selected_icon' => $selectedIcon,
                'duration_minutes' => $validated['duration_minutes'],
                'plan_months' => $validated['plan_months'],
                'starts_at' => $startsAt->toDateString(),
                'ends_at' => $endsAt->toDateString(),
                'is_active' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            $this->generateScheduleItems(
                userId: $user->id,
                planId: $planId,
                habitId: $habitId,
                categoryId: (int) $validated['category_id'],
                selectedDays: $selectedDays,
                selectedIcon: $selectedIcon,
                durationMinutes: (int) $validated['duration_minutes'],
                startsAt: $startsAt,
                endsAt: $endsAt
            );

            return $planId;
        });

        $plan = $this->findPlan($planId);

        return response()->json($this->formatPlan($plan), 201);
    }

    public function weeklySchedule(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'week_start' => ['required', 'date'],
        ]);

        $weekStart = Carbon::parse($validated['week_start'])->startOfDay();
        $weekEnd = $weekStart->copy()->addDays(6)->endOfDay();

        $minDate = Carbon::today()->subMonths(6)->startOfWeek(Carbon::SUNDAY);
        $maxDate = Carbon::today()->addMonths(6)->startOfWeek(Carbon::SUNDAY);

        if ($weekStart->lt($minDate) || $weekStart->gt($maxDate)) {
            throw ValidationException::withMessages([
                'week_start' => ['You can only view schedules within 6 months past and 6 months future.'],
            ]);
        }

        $this->markPastPendingHabitsAsMissed($user->id);

        $items = DB::table('user_habit_schedule_items')
            ->leftJoin('habits', 'user_habit_schedule_items.habit_id', '=', 'habits.id')
            ->leftJoin('habit_categories', 'user_habit_schedule_items.category_id', '=', 'habit_categories.id')
            ->where('user_habit_schedule_items.user_id', $user->id)
            ->whereBetween('user_habit_schedule_items.scheduled_date', [
                $weekStart->toDateString(),
                $weekEnd->toDateString(),
            ])
            ->where('user_habit_schedule_items.status', '!=', 'removed')
            ->select(
                'user_habit_schedule_items.*',
                'habits.name as habit_name',
                'habits.description as habit_description',
                'habits.icon as habit_icon',
                'habits.habit_type as habit_type',
                'habits.created_by_user_id as habit_created_by_user_id',
                'habit_categories.name as category_name',
                'habit_categories.icon as category_icon'
            )
            ->orderBy('user_habit_schedule_items.scheduled_date')
            ->orderBy('user_habit_schedule_items.id')
            ->get()
            ->map(function ($item) {
                return $this->formatScheduleItem($item);
            });

return response()->json([
    'week_start' => $weekStart->toDateString(),
    'week_end' => $weekEnd->toDateString(),
    'active_xp_boosters' => $this->getActiveXpBoosters($user->id),
    'items' => $items,
]);
    }

    public function complete(Request $request, int $scheduleItemId)
    {
        $user = $request->user();

        $result = DB::transaction(function () use ($user, $scheduleItemId) {
            $scheduleItem = DB::table('user_habit_schedule_items')
                ->where('id', $scheduleItemId)
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->first();

            if (! $scheduleItem) {
                abort(404, 'Scheduled habit not found.');
            }

            $scheduledDate = Carbon::parse($scheduleItem->scheduled_date)->toDateString();
            $today = Carbon::today()->toDateString();

            if ($scheduledDate !== $today) {
                throw ValidationException::withMessages([
                    'scheduled_date' => ['You can only complete a habit during its scheduled day.'],
                ]);
            }

            if ($scheduleItem->status === 'completed') {
                $formattedItem = $this->findScheduleItem($scheduleItem->id);

                return [
                    'schedule_item' => $this->formatScheduleItem($formattedItem),
                    'dashboard_stats' => $this->getDashboardStats($user->id),
                    'xp_earned' => (int) ($scheduleItem->xp_earned ?? 0),
                    'coins_earned' => 0,
                    'gems_earned' => 0,
                    'xp_multiplier' => 1,
                    'message' => 'Habit already completed.',
                ];
            }

            $gamification = app(GamificationService::class);

            $rewardResult = $gamification->awardHabitCompletionXp(
                userId: $user->id,
                scheduleItemId: $scheduleItem->id
            );

            DB::table('user_habit_schedule_items')
                ->where('id', $scheduleItem->id)
                ->where('user_id', $user->id)
                ->update([
                    'status' => 'completed',
                    'completed_at' => now(),
                    'xp_earned' => $rewardResult['xp_awarded'],
                    'updated_at' => now(),
                ]);

            $this->updateGlobalStreak($user->id);
            $this->updateCategoryHabitStreak(
    userId: $user->id,
    categoryId: (int) $scheduleItem->category_id
);

            $updatedItem = $this->findScheduleItem($scheduleItem->id);

            return [
                'schedule_item' => $this->formatScheduleItem($updatedItem),
                'dashboard_stats' => $rewardResult['profile'],
                'xp_earned' => $rewardResult['xp_awarded'],
                'base_xp' => $rewardResult['base_xp'],
                'coins_earned' => $rewardResult['coins_earned'],
                'gems_earned' => $rewardResult['gems_earned'],
                'xp_multiplier' => $rewardResult['xp_multiplier'],
                'old_level' => $rewardResult['old_level'],
                'new_level' => $rewardResult['new_level'],
                'levels_gained' => $rewardResult['levels_gained'],
                'message' => 'Habit completed successfully.',
            ];
        });

        return response()->json($result);
    }
public function removeScheduleItem(Request $request, int $scheduleItemId)
{
    $user = $request->user();

    $result = DB::transaction(function () use ($user, $scheduleItemId) {
        $scheduleItem = DB::table('user_habit_schedule_items')
            ->where('id', $scheduleItemId)
            ->where('user_id', $user->id)
            ->lockForUpdate()
            ->first();

        if (! $scheduleItem) {
            abort(404, 'Scheduled habit not found.');
        }

        if (in_array($scheduleItem->status, ['completed', 'missed', 'forgone'], true)) {
            throw ValidationException::withMessages([
                'schedule_item' => [
                    'Completed or missed habits cannot be removed because they are kept as history.',
                ],
            ]);
        }

        if ($scheduleItem->status === 'removed') {
            return [
                'message' => 'Habit was already removed.',
                'schedule_item_id' => $scheduleItem->id,
            ];
        }

        DB::table('user_habit_schedule_items')
            ->where('id', $scheduleItem->id)
            ->where('user_id', $user->id)
            ->update([
                'status' => 'removed',
                'removed_at' => now(),
                'removed_reason' => 'Removed by user from dashboard.',
                'updated_at' => now(),
            ]);

        return [
            'message' => 'Habit removed from schedule.',
            'schedule_item_id' => $scheduleItem->id,
        ];
    });

    return response()->json($result);
}
public function removePlan(Request $request, int $planId)
{
    $user = $request->user();

    $result = DB::transaction(function () use ($user, $planId) {
        $plan = DB::table('user_habit_plans')
            ->where('id', $planId)
            ->where('user_id', $user->id)
            ->lockForUpdate()
            ->first();

        if (! $plan) {
            abort(404, 'Habit plan not found.');
        }

        DB::table('user_habit_plans')
            ->where('id', $planId)
            ->where('user_id', $user->id)
            ->update([
                'is_active' => 0,
                'removed_at' => now(),
                'removed_reason' => 'Removed by user.',
                'updated_at' => now(),
            ]);

        $removedCount = DB::table('user_habit_schedule_items')
            ->where('user_id', $user->id)
            ->where('user_habit_plan_id', $planId)
            ->where('status', 'pending')
            ->where('scheduled_date', '>=', Carbon::today()->toDateString())
            ->update([
                'status' => 'removed',
                'removed_at' => now(),
                'removed_reason' => 'Habit plan removed by user.',
                'updated_at' => now(),
            ]);

        return [
            'message' => 'Habit plan removed. Upcoming pending habits were cancelled.',
            'plan_id' => $planId,
            'removed_schedule_items' => $removedCount,
        ];
    });

    return response()->json($result);
}
    private function validateDailyHabitLimit(
        int $userId,
        array $selectedDays,
        Carbon $startsAt,
        Carbon $endsAt
    ): void {
        $currentDate = $startsAt->copy();
        $limitErrors = [];

        while ($currentDate->lte($endsAt)) {
            $dayName = strtolower($currentDate->format('l'));

            if (in_array($dayName, $selectedDays, true)) {
                $existingCount = DB::table('user_habit_schedule_items')
                    ->where('user_id', $userId)
                    ->where('scheduled_date', $currentDate->toDateString())
                    ->whereIn('status', ['pending', 'completed'])
                    ->count();

                if ($existingCount >= 5) {
                    $limitErrors[] = $currentDate->toDateString();
                }
            }

            $currentDate->addDay();
        }

        if (! empty($limitErrors)) {
            throw ValidationException::withMessages([
                'selected_days' => [
                    'You already have 5 habits scheduled on: ' .
                    implode(', ', array_slice($limitErrors, 0, 5)) .
                    '. Maximum is 5 habits per day.',
                ],
            ]);
        }
    }

    private function generateScheduleItems(
        int $userId,
        int $planId,
        int $habitId,
        int $categoryId,
        array $selectedDays,
        ?string $selectedIcon,
        int $durationMinutes,
        Carbon $startsAt,
        Carbon $endsAt
    ): void {
        $currentDate = $startsAt->copy();

        while ($currentDate->lte($endsAt)) {
            $dayName = strtolower($currentDate->format('l'));

            if (in_array($dayName, $selectedDays, true)) {
                DB::table('user_habit_schedule_items')->insertOrIgnore([
                    'user_id' => $userId,
                    'user_habit_plan_id' => $planId,
                    'habit_id' => $habitId,
                    'category_id' => $categoryId,
                    'scheduled_date' => $currentDate->toDateString(),
                    'duration_minutes' => $durationMinutes,
                    'selected_icon' => $selectedIcon,
                    'status' => 'pending',
                    'completed_at' => null,
                    'xp_earned' => null,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            $currentDate->addDay();
        }
    }

    private function markPastPendingHabitsAsMissed(int $userId): void
{
    $missedItems = DB::table('user_habit_schedule_items')
        ->where('user_id', $userId)
        ->where('scheduled_date', '<', Carbon::today()->toDateString())
        ->where('status', 'pending')
        ->select('id', 'category_id')
        ->get();

    if ($missedItems->isEmpty()) {
        return;
    }

    DB::table('user_habit_schedule_items')
        ->whereIn('id', $missedItems->pluck('id')->toArray())
        ->update([
            'status' => 'missed',
            'updated_at' => now(),
        ]);

    $categoryIds = $missedItems
        ->pluck('category_id')
        ->unique()
        ->filter()
        ->values();

    foreach ($categoryIds as $categoryId) {
        $this->breakCategoryHabitStreak($userId, (int) $categoryId);
    }
}

    private function updateGlobalStreak(int $userId): void
    {
        $today = Carbon::today()->toDateString();
        $yesterday = Carbon::yesterday()->toDateString();

        $streak = DB::table('user_streaks')
            ->where('user_id', $userId)
            ->where('streak_type', 'global')
            ->lockForUpdate()
            ->first();

        if (! $streak) {
            DB::table('user_streaks')->insert([
                'user_id' => $userId,
                'streak_type' => 'global',
                'category_id' => null,
                'habit_id' => null,
                'current_streak' => 1,
                'longest_streak' => 1,
                'last_completed_date' => $today,
                'streak_status' => 'active',
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return;
        }

        if ($streak->last_completed_date === $today) {
            return;
        }

        $newCurrentStreak = $streak->last_completed_date === $yesterday
            ? (int) $streak->current_streak + 1
            : 1;

        DB::table('user_streaks')
            ->where('id', $streak->id)
            ->update([
                'current_streak' => $newCurrentStreak,
                'longest_streak' => max((int) $streak->longest_streak, $newCurrentStreak),
                'last_completed_date' => $today,
                'streak_status' => 'active',
                'updated_at' => now(),
            ]);
    }
    private function updateCategoryHabitStreak(int $userId, int $categoryId): void
{
    $streak = DB::table('user_streaks')
        ->where('user_id', $userId)
        ->where('streak_type', 'category')
        ->where('category_id', $categoryId)
        ->whereNull('habit_id')
        ->lockForUpdate()
        ->first();

    if (! $streak) {
        DB::table('user_streaks')->insert([
            'user_id' => $userId,
            'streak_type' => 'category',
            'category_id' => $categoryId,
            'habit_id' => null,
            'current_streak' => 1,
            'longest_streak' => 1,
            'previous_streak' => 0,
            'last_completed_date' => Carbon::today()->toDateString(),
            'broken_at' => null,
            'restore_expires_at' => null,
            'streak_status' => 'active',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return;
    }

    $newCurrentStreak = (int) $streak->current_streak + 1;

    DB::table('user_streaks')
        ->where('id', $streak->id)
        ->update([
            'current_streak' => $newCurrentStreak,
            'longest_streak' => max((int) $streak->longest_streak, $newCurrentStreak),
            'last_completed_date' => Carbon::today()->toDateString(),
            'broken_at' => null,
            'restore_expires_at' => null,
            'streak_status' => 'active',
            'updated_at' => now(),
        ]);
}

private function breakCategoryHabitStreak(int $userId, int $categoryId): void
{
    $streak = DB::table('user_streaks')
        ->where('user_id', $userId)
        ->where('streak_type', 'category')
        ->where('category_id', $categoryId)
        ->whereNull('habit_id')
        ->lockForUpdate()
        ->first();

    if (! $streak) {
        DB::table('user_streaks')->insert([
            'user_id' => $userId,
            'streak_type' => 'category',
            'category_id' => $categoryId,
            'habit_id' => null,
            'current_streak' => 0,
            'longest_streak' => 0,
            'previous_streak' => 0,
            'last_completed_date' => null,
            'broken_at' => now(),
            'restore_expires_at' => now()->addHours(24),
            'streak_status' => 'broken',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return;
    }

    if ((int) $streak->current_streak <= 0 && $streak->streak_status === 'broken') {
        return;
    }

    DB::table('user_streaks')
        ->where('id', $streak->id)
        ->update([
            'previous_streak' => (int) $streak->current_streak,
            'current_streak' => 0,
            'broken_at' => now(),
            'restore_expires_at' => now()->addHours(24),
            'streak_status' => 'broken',
            'updated_at' => now(),
        ]);
}

    private function getDashboardStats(int $userId): array
    {
        $profile = DB::table('user_profiles')
            ->where('user_id', $userId)
            ->first();

        if (! $profile) {
            return [
                'total_xp' => 0,
                'current_level' => 1,
                'rank_title' => 'Novice',
                'current_level_xp' => 0,
                'xp_to_next_level' => 1000,
                'coins' => 0,
                'gems' => 0,
                'global_streak' => 0,
                'login_streak' => 0,
            ];
        }

        $totalXp = (int) $profile->total_xp;
        $currentLevel = intdiv($totalXp, 1000) + 1;
        $currentLevelXp = $totalXp % 1000;

        $globalStreak = DB::table('user_streaks')
            ->where('user_id', $userId)
            ->where('streak_type', 'global')
            ->value('current_streak');

        return [
            'total_xp' => $totalXp,
            'current_level' => $currentLevel,
            'rank_title' => $this->getRankTitle($currentLevel),
            'current_level_xp' => $currentLevelXp,
            'xp_to_next_level' => 1000 - $currentLevelXp,
            'coins' => (int) $profile->coins,
            'gems' => (int) $profile->gems,
            'global_streak' => (int) ($globalStreak ?? 0),
            'login_streak' => (int) ($globalStreak ?? 0),
        ];
    }

    private function getRankTitle(int $level): string
    {
        if ($level >= 500) return 'Eternal';
        if ($level >= 400) return 'Immortal';
        if ($level >= 300) return 'Grandmaster';
        if ($level >= 100) return 'Master';
        if ($level >= 50) return 'Challenger';
        if ($level >= 10) return 'Intermediate';
        if ($level >= 5) return 'Beginner';

        return 'Novice';
    }

    private function getDefaultIconForCategory(int $categoryId): string
    {
        $categoryName = DB::table('habit_categories')
            ->where('id', $categoryId)
            ->value('name');

        return match (strtolower((string) $categoryName)) {
            'health' => 'HeartPulse',
            'education' => 'BookOpen',
            'creative' => 'Palette',
            default => 'Target',
        };
    }

    private function generateUniqueHabitSlug(string $name, int $userId): string
    {
        $baseSlug = strtolower(trim(preg_replace('/[^A-Za-z0-9]+/', '-', $name), '-'));

        if ($baseSlug === '') {
            $baseSlug = 'custom-habit';
        }

        $baseSlug = $baseSlug . '-user-' . $userId;

        $slug = $baseSlug;
        $counter = 1;

        while (DB::table('habits')->where('slug', $slug)->exists()) {
            $slug = $baseSlug . '-' . $counter;
            $counter++;
        }

        return $slug;
    }

    private function findPlan(int $planId): ?object
    {
        return DB::table('user_habit_plans')
            ->leftJoin('habits', 'user_habit_plans.habit_id', '=', 'habits.id')
            ->leftJoin('habit_categories', 'user_habit_plans.category_id', '=', 'habit_categories.id')
            ->where('user_habit_plans.id', $planId)
            ->select(
                'user_habit_plans.*',
                'habits.name as habit_name',
                'habits.description as habit_description',
                'habits.icon as habit_icon',
                'habits.habit_type as habit_type',
                'habits.created_by_user_id as habit_created_by_user_id',
                'habit_categories.name as category_name',
                'habit_categories.icon as category_icon'
            )
            ->first();
    }

    private function findScheduleItem(int $scheduleItemId): ?object
    {
        return DB::table('user_habit_schedule_items')
            ->leftJoin('habits', 'user_habit_schedule_items.habit_id', '=', 'habits.id')
            ->leftJoin('habit_categories', 'user_habit_schedule_items.category_id', '=', 'habit_categories.id')
            ->where('user_habit_schedule_items.id', $scheduleItemId)
            ->select(
                'user_habit_schedule_items.*',
                'habits.name as habit_name',
                'habits.description as habit_description',
                'habits.icon as habit_icon',
                'habits.habit_type as habit_type',
                'habits.created_by_user_id as habit_created_by_user_id',
                'habit_categories.name as category_name',
                'habit_categories.icon as category_icon'
            )
            ->first();
    }

    private function formatPlan(?object $plan): ?array
    {
        if (! $plan) {
            return null;
        }

        $selectedDays = $plan->selected_days;

        if (is_string($selectedDays)) {
            $decoded = json_decode($selectedDays, true);
            $selectedDays = is_array($decoded) ? $decoded : [];
        }

        return [
            'id' => (int) $plan->id,
            'user_id' => (int) $plan->user_id,
            'habit_id' => (int) $plan->habit_id,
            'category_id' => (int) $plan->category_id,
            'selected_days' => $selectedDays,
            'selected_icon' => $plan->selected_icon,
            'duration_minutes' => (int) $plan->duration_minutes,
            'plan_months' => (int) $plan->plan_months,
            'starts_at' => $plan->starts_at,
            'ends_at' => $plan->ends_at,
            'is_active' => (bool) $plan->is_active,
            'created_at' => $plan->created_at,
            'updated_at' => $plan->updated_at,
            'habit' => [
                'id' => (int) $plan->habit_id,
                'category_id' => (int) $plan->category_id,
                'name' => $plan->habit_name,
                'description' => $plan->habit_description,
                'icon' => $plan->habit_icon ?: $plan->selected_icon ?: 'Target',
                'habit_type' => $plan->habit_type,
                'created_by_user_id' => $plan->habit_created_by_user_id,
            ],
            'category' => [
                'id' => (int) $plan->category_id,
                'name' => $plan->category_name,
                'icon' => $plan->category_icon,
            ],
        ];
    }

    private function formatScheduleItem(?object $item): ?array
    {
        if (! $item) {
            return null;
        }

        return [
            'id' => (int) $item->id,
            'user_id' => (int) $item->user_id,
            'user_habit_plan_id' => (int) $item->user_habit_plan_id,
            'habit_id' => (int) $item->habit_id,
            'category_id' => (int) $item->category_id,
            'scheduled_date' => $item->scheduled_date,
            'duration_minutes' => (int) $item->duration_minutes,
            'selected_icon' => $item->selected_icon,
            'status' => $item->status,
            'completed_at' => $item->completed_at,
            'xp_earned' => $item->xp_earned !== null ? (int) $item->xp_earned : null,
            'created_at' => $item->created_at,
            'updated_at' => $item->updated_at,
            'habit' => [
                'id' => (int) $item->habit_id,
                'category_id' => (int) $item->category_id,
                'name' => $item->habit_name,
                'description' => $item->habit_description,
                'icon' => $item->habit_icon ?: $item->selected_icon ?: 'Target',
                'habit_type' => $item->habit_type,
                'created_by_user_id' => $item->habit_created_by_user_id,
            ],
            'category' => [
                'id' => (int) $item->category_id,
                'name' => $item->category_name,
                'icon' => $item->category_icon,
            ],
        ];
    }
    private function getActiveXpBoosters(int $userId): array
{
    DB::table('user_active_xp_boosters')
        ->where('user_id', $userId)
        ->where('is_active', 1)
        ->where('expires_at', '<=', now())
        ->update([
            'is_active' => 0,
            'updated_at' => now(),
        ]);

    $boosters = DB::table('user_active_xp_boosters')
        ->leftJoin('inventory_items', 'user_active_xp_boosters.inventory_item_id', '=', 'inventory_items.id')
        ->where('user_active_xp_boosters.user_id', $userId)
        ->where('user_active_xp_boosters.is_active', 1)
        ->where('user_active_xp_boosters.starts_at', '<=', now())
        ->where('user_active_xp_boosters.expires_at', '>', now())
        ->select(
            'user_active_xp_boosters.id',
            'user_active_xp_boosters.inventory_item_id',
            'user_active_xp_boosters.multiplier',
            'user_active_xp_boosters.starts_at',
            'user_active_xp_boosters.expires_at',
            'inventory_items.name as item_name'
        )
        ->orderBy('user_active_xp_boosters.expires_at')
        ->limit(3)
        ->get();

    $totalMultiplier = (float) $boosters->sum(function ($booster) {
        return (float) $booster->multiplier;
    });

    return [
        'active_booster_count' => $boosters->count(),
        'total_multiplier' => $boosters->isEmpty() ? 1.0 : $totalMultiplier,
        'boosters' => $boosters->map(function ($booster) {
            $expiresAt = \Carbon\Carbon::parse($booster->expires_at);
            $now = now();

            return [
                'id' => (int) $booster->id,
                'inventory_item_id' => $booster->inventory_item_id !== null
                    ? (int) $booster->inventory_item_id
                    : null,
                'name' => $booster->item_name ?: 'XP Booster',
                'multiplier' => (float) $booster->multiplier,
                'starts_at' => $booster->starts_at,
                'expires_at' => $booster->expires_at,
                'days_left' => max(0, $now->diffInDays($expiresAt, false)),
                'hours_left' => max(0, $now->diffInHours($expiresAt, false)),
            ];
        })->values(),
    ];
}
}