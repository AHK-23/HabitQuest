<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function stats(Request $request)
    {
        $user = $request->user();

        $profile = DB::table('user_profiles')
            ->where('user_id', $user->id)
            ->first();

        if (! $profile) {
            DB::table('user_profiles')->insert([
                'user_id' => $user->id,
                'total_xp' => 0,
                'current_level' => 1,
                'coins' => 0,
                'gems' => 0,
                'active_profile_frame_id' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            $profile = DB::table('user_profiles')
                ->where('user_id', $user->id)
                ->first();
        }

        $totalXp = (int) $profile->total_xp;
        $currentLevel = intdiv($totalXp, 1000) + 1;
        $currentLevelXp = $totalXp % 1000;
        $xpToNextLevel = 1000 - $currentLevelXp;

        $rankTitle = $this->getRankTitle($currentLevel);

        $today = now()->toDateString();

        /*
        |--------------------------------------------------------------------------
        | New Weekly Schedule Stats
        |--------------------------------------------------------------------------
        | These are based on the new user_habit_schedule_items table.
        |--------------------------------------------------------------------------
        */

        $scheduledToday = DB::table('user_habit_schedule_items')
            ->where('user_id', $user->id)
            ->where('scheduled_date', $today)
            ->count();

        $completedToday = DB::table('user_habit_schedule_items')
            ->where('user_id', $user->id)
            ->where('scheduled_date', $today)
            ->where('status', 'completed')
            ->count();

        $missedToday = DB::table('user_habit_schedule_items')
            ->where('user_id', $user->id)
            ->where('scheduled_date', $today)
            ->where('status', 'missed')
            ->count();

        /*
        |--------------------------------------------------------------------------
        | Compatibility With Old Daily Habit Table
        |--------------------------------------------------------------------------
        | Kept so older parts of your app do not break.
        |--------------------------------------------------------------------------
        */

        $oldTotalToday = DB::table('user_daily_habits')
            ->where('user_id', $user->id)
            ->where('habit_date', $today)
            ->count();

        $oldCompletedToday = DB::table('user_daily_habits')
            ->where('user_id', $user->id)
            ->where('habit_date', $today)
            ->where('status', 'completed')
            ->count();

        /*
        |--------------------------------------------------------------------------
        | Badges / Inventory Counts
        |--------------------------------------------------------------------------
        | These are not displayed as old dashboard cards anymore, but the data
        | remains available for other pages.
        |--------------------------------------------------------------------------
        */

        $badgesCount = DB::table('user_badges')
            ->where('user_id', $user->id)
            ->count();

        $inventoryCount = DB::table('user_inventory')
            ->where('user_id', $user->id)
            ->sum('quantity');

        /*
        |--------------------------------------------------------------------------
        | Streaks
        |--------------------------------------------------------------------------
        | Your current table tracks global/category/habit streaks.
        | For now, login_streak is mapped to global_streak for frontend display.
        |--------------------------------------------------------------------------
        */

        $globalStreakRecord = DB::table('user_streaks')
            ->where('user_id', $user->id)
            ->where('streak_type', 'global')
            ->first();

        $globalStreak = (int) ($globalStreakRecord->current_streak ?? 0);
        $longestStreak = (int) ($globalStreakRecord->longest_streak ?? 0);
        $activeBoosters = $this->getActiveXpBoosters($user->id);
        $categoryStreaks = $this->getCategoryStreaks($user->id);

        return response()->json([
            'user_id' => (int) $user->id,

            'total_xp' => $totalXp,
            'current_level' => $currentLevel,
            'rank_title' => $rankTitle,
            'current_level_xp' => $currentLevelXp,
            'xp_to_next_level' => $xpToNextLevel,

            'coins' => (int) $profile->coins,
            'gems' => (int) $profile->gems,

            'global_streak' => $globalStreak,
            'login_streak' => $globalStreak,
            'longest_streak' => $longestStreak,

            'scheduled_today' => (int) $scheduledToday,
            'completed_today' => (int) $completedToday,
            'missed_today' => (int) $missedToday,

            'total_today' => (int) $scheduledToday,
            'category_streaks' => $categoryStreaks,

            // Old compatibility fields
            'old_total_today' => (int) $oldTotalToday,
            'old_completed_today' => (int) $oldCompletedToday,

            // Still available, but not shown as old dashboard cards
            'badges_count' => (int) $badgesCount,
            'inventory_count' => (int) $inventoryCount,
            'active_xp_boosters' => $activeBoosters,
        ]);
    }

    private function getRankTitle(int $level): string
    {
        if ($level >= 500) {
            return 'Eternal';
        }

        if ($level >= 400) {
            return 'Immortal';
        }

        if ($level >= 300) {
            return 'Grandmaster';
        }

        if ($level >= 100) {
            return 'Master';
        }

        if ($level >= 50) {
            return 'Challenger';
        }

        if ($level >= 10) {
            return 'Intermediate';
        }

        if ($level >= 5) {
            return 'Beginner';
        }

        return 'Novice';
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
private function getCategoryStreaks(int $userId): array
{
    $categories = DB::table('habit_categories')
        ->where('is_active', 1)
        ->orderBy('id')
        ->get();

    $streaks = DB::table('user_streaks')
        ->where('user_id', $userId)
        ->where('streak_type', 'category')
        ->get()
        ->keyBy('category_id');

    return $categories->map(function ($category) use ($streaks) {
        $streak = $streaks->get($category->id);

        return [
            'category_id' => (int) $category->id,
            'category_name' => $category->name,
            'category_slug' => $category->slug,
            'icon' => $category->icon,
            'current_streak' => $streak ? (int) $streak->current_streak : 0,
            'longest_streak' => $streak ? (int) $streak->longest_streak : 0,
            'previous_streak' => $streak ? (int) $streak->previous_streak : 0,
            'streak_status' => $streak ? $streak->streak_status : 'active',
            'last_completed_date' => $streak ? $streak->last_completed_date : null,
            'broken_at' => $streak ? $streak->broken_at : null,
            'restore_expires_at' => $streak ? $streak->restore_expires_at : null,
        ];
    })->values()->toArray();
}
}