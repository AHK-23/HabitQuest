<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;

class HabitController extends Controller
{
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

    public function categories()
    {
        $hasDescription = Schema::hasColumn('habit_categories', 'description');
        $hasIcon = Schema::hasColumn('habit_categories', 'icon');
        $hasIsActive = Schema::hasColumn('habit_categories', 'is_active');
        $hasDisplayOrder = Schema::hasColumn('habit_categories', 'display_order');

        $query = DB::table('habit_categories');

        if ($hasIsActive) {
            $query->where('is_active', 1);
        }

        if ($hasDisplayOrder) {
            $query->orderBy('display_order');
        }

        $categories = $query
            ->orderBy('name')
            ->get()
            ->map(function ($category) use ($hasDescription, $hasIcon, $hasIsActive) {
                return [
                    'id' => (int) $category->id,
                    'name' => $category->name,
                    'description' => $hasDescription ? $category->description : null,
                    'icon' => $hasIcon ? $category->icon : $this->getDefaultIconForCategoryName($category->name),
                    'is_active' => $hasIsActive ? (bool) $category->is_active : true,
                ];
            });

        return response()->json($categories);
    }

    public function habitsByCategory(Request $request, int $categoryId)
    {
        $user = $request->user();

        $hasDescription = Schema::hasColumn('habits', 'description');
        $hasIcon = Schema::hasColumn('habits', 'icon');
        $hasHabitType = Schema::hasColumn('habits', 'habit_type');
        $hasCreatedByUserId = Schema::hasColumn('habits', 'created_by_user_id');
        $hasIsActive = Schema::hasColumn('habits', 'is_active');

        $query = DB::table('habits')
            ->where('category_id', $categoryId);

        if ($hasIsActive) {
            $query->where('is_active', 1);
        }

        if ($hasHabitType && $hasCreatedByUserId) {
            $query->where(function ($subQuery) use ($user) {
                $subQuery
                    ->where('habit_type', 'system')
                    ->orWhere(function ($customQuery) use ($user) {
                        $customQuery
                            ->where('habit_type', 'custom')
                            ->where('created_by_user_id', $user->id);
                    });
            });
        }

        $habits = $query
            ->orderBy('name')
            ->get()
            ->map(function ($habit) use (
                $hasDescription,
                $hasIcon,
                $hasHabitType,
                $hasCreatedByUserId,
                $hasIsActive
            ) {
                return [
                    'id' => (int) $habit->id,
                    'category_id' => (int) $habit->category_id,
                    'name' => $habit->name,
                    'description' => $hasDescription ? $habit->description : null,
                    'icon' => $hasIcon ? ($habit->icon ?: 'Target') : 'Target',
                    'habit_type' => $hasHabitType ? $habit->habit_type : 'system',
                    'created_by_user_id' => $hasCreatedByUserId ? $habit->created_by_user_id : null,
                    'is_active' => $hasIsActive ? (bool) $habit->is_active : true,
                ];
            });

        return response()->json($habits);
    }

    public function storeCustomHabit(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'category_id' => ['required', 'integer', 'exists:habit_categories,id'],
            'name' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:500'],
            'icon' => ['nullable', 'string', 'max:50'],
        ]);

        if (! empty($validated['icon']) && ! in_array($validated['icon'], $this->allowedIcons, true)) {
            throw ValidationException::withMessages([
                'icon' => ['Invalid icon selected.'],
            ]);
        }

        $hasDescription = Schema::hasColumn('habits', 'description');
        $hasIcon = Schema::hasColumn('habits', 'icon');
        $hasHabitType = Schema::hasColumn('habits', 'habit_type');
        $hasCreatedByUserId = Schema::hasColumn('habits', 'created_by_user_id');
        $hasIsActive = Schema::hasColumn('habits', 'is_active');
        $hasCreatedAt = Schema::hasColumn('habits', 'created_at');
        $hasUpdatedAt = Schema::hasColumn('habits', 'updated_at');

$habitName = trim($validated['name']);

$insertData = [
    'category_id' => $validated['category_id'],
    'name' => $habitName,
    'slug' => $this->generateUniqueHabitSlug($habitName, $user->id),
];

        if ($hasDescription) {
            $insertData['description'] = $validated['description'] ?? 'Custom habit created by user.';
        }

        if ($hasIcon) {
            $insertData['icon'] = $validated['icon'] ?? $this->getDefaultIconForCategory((int) $validated['category_id']);
        }

        if ($hasHabitType) {
            $insertData['habit_type'] = 'custom';
        }

        if ($hasCreatedByUserId) {
            $insertData['created_by_user_id'] = $user->id;
        }

        if ($hasIsActive) {
            $insertData['is_active'] = 1;
        }

        if ($hasCreatedAt) {
            $insertData['created_at'] = now();
        }

        if ($hasUpdatedAt) {
            $insertData['updated_at'] = now();
        }

        $habitId = DB::table('habits')->insertGetId($insertData);

        $habit = DB::table('habits')->where('id', $habitId)->first();

        return response()->json($this->formatHabit($habit), 201);
    }

    public function todayDailyHabits(Request $request)
    {
        $user = $request->user();
        $today = Carbon::today()->toDateString();

        if (! Schema::hasTable('user_daily_habits')) {
            return response()->json([]);
        }

        $hasIcon = Schema::hasColumn('habits', 'icon');
        $hasDescription = Schema::hasColumn('habits', 'description');
        $hasHabitType = Schema::hasColumn('habits', 'habit_type');
        $hasCreatedByUserId = Schema::hasColumn('habits', 'created_by_user_id');

        $items = DB::table('user_daily_habits')
            ->leftJoin('habits', 'user_daily_habits.habit_id', '=', 'habits.id')
            ->leftJoin('habit_categories', 'user_daily_habits.category_id', '=', 'habit_categories.id')
            ->where('user_daily_habits.user_id', $user->id)
            ->where('user_daily_habits.habit_date', $today)
            ->select(
                'user_daily_habits.*',
                'habits.name as habit_name',
                $hasDescription ? 'habits.description as habit_description' : DB::raw('NULL as habit_description'),
                $hasIcon ? 'habits.icon as habit_icon' : DB::raw('NULL as habit_icon'),
                $hasHabitType ? 'habits.habit_type as habit_type' : DB::raw('"system" as habit_type'),
                $hasCreatedByUserId ? 'habits.created_by_user_id as habit_created_by_user_id' : DB::raw('NULL as habit_created_by_user_id'),
                'habit_categories.name as category_name'
            )
            ->orderBy('user_daily_habits.id')
            ->get()
            ->map(function ($item) {
                return $this->formatDailyHabit($item);
            });

        return response()->json($items);
    }

    public function storeDailyHabit(Request $request)
    {
        $user = $request->user();

        if (! Schema::hasTable('user_daily_habits')) {
            abort(500, 'user_daily_habits table does not exist.');
        }

        $validated = $request->validate([
            'habit_id' => ['required', 'integer', 'exists:habits,id'],
            'category_id' => ['required', 'integer', 'exists:habit_categories,id'],
            'habit_date' => ['nullable', 'date'],
            'duration_minutes' => ['nullable', 'integer', 'min:30', 'max:180'],
        ]);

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

        $habitDate = $validated['habit_date'] ?? Carbon::today()->toDateString();

        $existingTodayCount = DB::table('user_daily_habits')
            ->where('user_id', $user->id)
            ->where('habit_date', $habitDate)
            ->count();

        if ($existingTodayCount >= 5) {
            throw ValidationException::withMessages([
                'habit_date' => ['You can only schedule up to 5 habits per day.'],
            ]);
        }

        $insertData = [
            'user_id' => $user->id,
            'habit_id' => $validated['habit_id'],
            'category_id' => $validated['category_id'],
            'habit_date' => $habitDate,
            'status' => 'pending',
        ];

        if (Schema::hasColumn('user_daily_habits', 'duration_minutes')) {
            $insertData['duration_minutes'] = $validated['duration_minutes'] ?? 30;
        }

        if (Schema::hasColumn('user_daily_habits', 'created_at')) {
            $insertData['created_at'] = now();
        }

        if (Schema::hasColumn('user_daily_habits', 'updated_at')) {
            $insertData['updated_at'] = now();
        }

        $dailyHabitId = DB::table('user_daily_habits')->insertGetId($insertData);

        $item = DB::table('user_daily_habits')
            ->leftJoin('habits', 'user_daily_habits.habit_id', '=', 'habits.id')
            ->leftJoin('habit_categories', 'user_daily_habits.category_id', '=', 'habit_categories.id')
            ->where('user_daily_habits.id', $dailyHabitId)
            ->select(
                'user_daily_habits.*',
                'habits.name as habit_name',
                Schema::hasColumn('habits', 'description') ? 'habits.description as habit_description' : DB::raw('NULL as habit_description'),
                Schema::hasColumn('habits', 'icon') ? 'habits.icon as habit_icon' : DB::raw('NULL as habit_icon'),
                Schema::hasColumn('habits', 'habit_type') ? 'habits.habit_type as habit_type' : DB::raw('"system" as habit_type'),
                Schema::hasColumn('habits', 'created_by_user_id') ? 'habits.created_by_user_id as habit_created_by_user_id' : DB::raw('NULL as habit_created_by_user_id'),
                'habit_categories.name as category_name'
            )
            ->first();

        return response()->json($this->formatDailyHabit($item), 201);
    }

    public function updateDailyHabitStatus(Request $request, int $dailyHabitId)
    {
        $user = $request->user();

        if (! Schema::hasTable('user_daily_habits')) {
            abort(500, 'user_daily_habits table does not exist.');
        }

        $validated = $request->validate([
            'status' => ['required', 'string', 'in:pending,completed,missed,forgone'],
        ]);

        $dailyHabit = DB::table('user_daily_habits')
            ->where('id', $dailyHabitId)
            ->where('user_id', $user->id)
            ->first();

        if (! $dailyHabit) {
            abort(404, 'Daily habit not found.');
        }

        $habitDate = Carbon::parse($dailyHabit->habit_date)->toDateString();
        $today = Carbon::today()->toDateString();

        if ($validated['status'] === 'completed' && $habitDate !== $today) {
            throw ValidationException::withMessages([
                'habit_date' => ['You can only complete habits on their scheduled day.'],
            ]);
        }

        $updateData = [
            'status' => $validated['status'],
        ];

        if ($validated['status'] === 'completed') {
            if (Schema::hasColumn('user_daily_habits', 'completed_at')) {
                $updateData['completed_at'] = now();
            }

            if (Schema::hasColumn('user_daily_habits', 'xp_earned')) {
                $updateData['xp_earned'] = 30;
            }
        }

        if (Schema::hasColumn('user_daily_habits', 'updated_at')) {
            $updateData['updated_at'] = now();
        }

        DB::table('user_daily_habits')
            ->where('id', $dailyHabitId)
            ->where('user_id', $user->id)
            ->update($updateData);

        if ($validated['status'] === 'completed' && $dailyHabit->status !== 'completed') {
            $this->awardXp($user->id, 30, $dailyHabitId);
        }

        $updatedItem = DB::table('user_daily_habits')
            ->leftJoin('habits', 'user_daily_habits.habit_id', '=', 'habits.id')
            ->leftJoin('habit_categories', 'user_daily_habits.category_id', '=', 'habit_categories.id')
            ->where('user_daily_habits.id', $dailyHabitId)
            ->select(
                'user_daily_habits.*',
                'habits.name as habit_name',
                Schema::hasColumn('habits', 'description') ? 'habits.description as habit_description' : DB::raw('NULL as habit_description'),
                Schema::hasColumn('habits', 'icon') ? 'habits.icon as habit_icon' : DB::raw('NULL as habit_icon'),
                Schema::hasColumn('habits', 'habit_type') ? 'habits.habit_type as habit_type' : DB::raw('"system" as habit_type'),
                Schema::hasColumn('habits', 'created_by_user_id') ? 'habits.created_by_user_id as habit_created_by_user_id' : DB::raw('NULL as habit_created_by_user_id'),
                'habit_categories.name as category_name'
            )
            ->first();

        return response()->json($this->formatDailyHabit($updatedItem));
    }

    private function awardXp(int $userId, int $xpEarned, int $sourceId): void
    {
        DB::transaction(function () use ($userId, $xpEarned, $sourceId) {
            if (Schema::hasTable('xp_transactions')) {
                DB::table('xp_transactions')->insert([
                    'user_id' => $userId,
                    'amount' => $xpEarned,
                    'source_type' => 'habit_completion',
                    'source_id' => $sourceId,
                    'description' => 'Completed daily habit',
                    'created_by' => null,
                    'created_at' => now(),
                ]);
            }

            $profile = DB::table('user_profiles')
                ->where('user_id', $userId)
                ->lockForUpdate()
                ->first();

            if (! $profile) {
                DB::table('user_profiles')->insert([
                    'user_id' => $userId,
                    'total_xp' => 0,
                    'current_level' => 1,
                    'coins' => 0,
                    'gems' => 0,
                    'active_profile_frame_id' => null,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                $profile = DB::table('user_profiles')
                    ->where('user_id', $userId)
                    ->lockForUpdate()
                    ->first();
            }

            $oldTotalXp = (int) $profile->total_xp;
            $oldLevel = intdiv($oldTotalXp, 1000) + 1;

            $newTotalXp = $oldTotalXp + $xpEarned;
            $newLevel = intdiv($newTotalXp, 1000) + 1;

            $coinsEarned = 0;

            if ($newLevel > $oldLevel) {
                $coinsEarned = ($newLevel - $oldLevel) * 30;
            }

            DB::table('user_profiles')
                ->where('user_id', $userId)
                ->update([
                    'total_xp' => $newTotalXp,
                    'current_level' => $newLevel,
                    'coins' => (int) $profile->coins + $coinsEarned,
                    'updated_at' => now(),
                ]);

            if ($coinsEarned > 0 && Schema::hasTable('wallet_transactions')) {
                DB::table('wallet_transactions')->insert([
                    'user_id' => $userId,
                    'currency_type' => 'coins',
                    'amount' => $coinsEarned,
                    'transaction_type' => 'earned',
                    'source_type' => 'level_up',
                    'source_id' => $sourceId,
                    'description' => 'Level up reward from daily habit completion',
                    'created_by' => null,
                    'created_at' => now(),
                ]);
            }
        });
    }

    private function formatHabit(object $habit): array
    {
        return [
            'id' => (int) $habit->id,
            'category_id' => (int) $habit->category_id,
            'name' => $habit->name,
            'description' => property_exists($habit, 'description') ? $habit->description : null,
            'icon' => property_exists($habit, 'icon') ? ($habit->icon ?: 'Target') : 'Target',
            'habit_type' => property_exists($habit, 'habit_type') ? $habit->habit_type : 'system',
            'created_by_user_id' => property_exists($habit, 'created_by_user_id') ? $habit->created_by_user_id : null,
            'is_active' => property_exists($habit, 'is_active') ? (bool) $habit->is_active : true,
            'created_at' => property_exists($habit, 'created_at') ? $habit->created_at : null,
            'updated_at' => property_exists($habit, 'updated_at') ? $habit->updated_at : null,
        ];
    }

    private function formatDailyHabit(?object $item): ?array
    {
        if (! $item) {
            return null;
        }

        return [
            'id' => (int) $item->id,
            'user_id' => (int) $item->user_id,
            'habit_id' => (int) $item->habit_id,
            'category_id' => (int) $item->category_id,
            'habit_date' => $item->habit_date,
            'duration_minutes' => property_exists($item, 'duration_minutes') ? (int) $item->duration_minutes : 30,
            'status' => $item->status,
            'completed_at' => property_exists($item, 'completed_at') ? $item->completed_at : null,
            'xp_earned' => property_exists($item, 'xp_earned') && $item->xp_earned !== null ? (int) $item->xp_earned : null,
            'created_at' => property_exists($item, 'created_at') ? $item->created_at : null,
            'updated_at' => property_exists($item, 'updated_at') ? $item->updated_at : null,
            'habit' => [
                'id' => (int) $item->habit_id,
                'category_id' => (int) $item->category_id,
                'name' => $item->habit_name,
                'description' => $item->habit_description,
                'icon' => $item->habit_icon ?: 'Target',
                'habit_type' => $item->habit_type,
                'created_by_user_id' => $item->habit_created_by_user_id,
            ],
            'category' => [
                'id' => (int) $item->category_id,
                'name' => $item->category_name,
            ],
        ];
    }

    private function getDefaultIconForCategory(int $categoryId): string
    {
        $categoryName = DB::table('habit_categories')
            ->where('id', $categoryId)
            ->value('name');

        return $this->getDefaultIconForCategoryName((string) $categoryName);
    }

    private function getDefaultIconForCategoryName(string $categoryName): string
    {
        return match (strtolower($categoryName)) {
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
}