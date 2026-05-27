<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class GamificationService
{
    public const XP_PER_LEVEL = 1000;
    public const HABIT_COMPLETION_BASE_XP = 30;
    public const COINS_PER_LEVEL = 50;
    public const GEMS_PER_5_LEVELS = 5;

    public function awardHabitCompletionXp(int $userId, int $scheduleItemId): array
    {
        return $this->awardXp(
            userId: $userId,
            baseXp: self::HABIT_COMPLETION_BASE_XP,
            sourceType: 'habit_completion',
            sourceId: $scheduleItemId,
            description: 'Completed scheduled habit'
        );
    }

    public function awardXp(
        int $userId,
        int $baseXp,
        string $sourceType,
        ?int $sourceId = null,
        ?string $description = null,
        ?int $createdBy = null
    ): array {
        return DB::transaction(function () use (
            $userId,
            $baseXp,
            $sourceType,
            $sourceId,
            $description,
            $createdBy
        ) {
            $profile = $this->getOrCreateProfile($userId);

            $oldTotalXp = (int) $profile->total_xp;
            $oldLevel = $this->calculateLevel($oldTotalXp);

$boosterData = $this->getActiveXpBoosterMultiplier($userId);
$multiplier = $boosterData['total_multiplier'];

$xpAwarded = (int) round($baseXp * $multiplier);

            $newTotalXp = $oldTotalXp + $xpAwarded;
            $newLevel = $this->calculateLevel($newTotalXp);

            $levelsGained = max(0, $newLevel - $oldLevel);

            $coinsEarned = $levelsGained * self::COINS_PER_LEVEL;

            $oldFiveLevelGroup = intdiv($oldLevel, 5);
            $newFiveLevelGroup = intdiv($newLevel, 5);
            $fiveLevelGroupsGained = max(0, $newFiveLevelGroup - $oldFiveLevelGroup);

            $gemsEarned = $fiveLevelGroupsGained * self::GEMS_PER_5_LEVELS;

            if (Schema::hasTable('xp_transactions')) {
                DB::table('xp_transactions')->insert([
                    'user_id' => $userId,
                    'amount' => $xpAwarded,
                    'source_type' => $sourceType,
                    'source_id' => $sourceId,
                    'description' => $description ?: 'XP awarded',
                    'created_by' => $createdBy,
                    'created_at' => now(),
                ]);
            }

            DB::table('user_profiles')
                ->where('user_id', $userId)
                ->update([
                    'total_xp' => $newTotalXp,
                    'current_level' => $newLevel,
                    'coins' => (int) $profile->coins + $coinsEarned,
                    'gems' => (int) $profile->gems + $gemsEarned,
                    'updated_at' => now(),
                ]);

            if ($coinsEarned > 0) {
                $this->recordWalletTransaction(
                    userId: $userId,
                    currencyType: 'coins',
                    amount: $coinsEarned,
                    transactionType: 'earned',
                    sourceType: 'level_up',
                    sourceId: $sourceId,
                    description: 'Level up reward: 50 coins per level',
                    createdBy: $createdBy
                );
            }

            if ($gemsEarned > 0) {
                $this->recordWalletTransaction(
                    userId: $userId,
                    currencyType: 'gems',
                    amount: $gemsEarned,
                    transactionType: 'earned',
                    sourceType: 'five_level_bonus',
                    sourceId: $sourceId,
                    description: 'Every 5 levels reward: 5 gems',
                    createdBy: $createdBy
                );
            }

            $updatedProfile = DB::table('user_profiles')
                ->where('user_id', $userId)
                ->first();

            return [
                'base_xp' => $baseXp,
                'xp_awarded' => $xpAwarded,
                'xp_multiplier' => $multiplier,
'active_boosters' => $boosterData['boosters'],
'active_booster_count' => $boosterData['active_booster_count'],
                
                'old_total_xp' => $oldTotalXp,
                'new_total_xp' => $newTotalXp,
                'old_level' => $oldLevel,
                'new_level' => $newLevel,
                'levels_gained' => $levelsGained,
                'coins_earned' => $coinsEarned,
                'gems_earned' => $gemsEarned,
                'profile' => [
                    'total_xp' => (int) $updatedProfile->total_xp,
                    'current_level' => (int) $updatedProfile->current_level,
                    'rank_title' => $this->getRankTitle((int) $updatedProfile->current_level),
                    'current_level_xp' => (int) $updatedProfile->total_xp % self::XP_PER_LEVEL,
                    'xp_to_next_level' => self::XP_PER_LEVEL - ((int) $updatedProfile->total_xp % self::XP_PER_LEVEL),
                    'coins' => (int) $updatedProfile->coins,
                    'gems' => (int) $updatedProfile->gems,
                ],
            ];
        });
    }

    public function calculateLevel(int $totalXp): int
    {
        return intdiv(max(0, $totalXp), self::XP_PER_LEVEL) + 1;
    }

    public function getRankTitle(int $level): string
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

    private function getOrCreateProfile(int $userId): object
    {
        $profile = DB::table('user_profiles')
            ->where('user_id', $userId)
            ->lockForUpdate()
            ->first();

        if ($profile) {
            return $profile;
        }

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

        return DB::table('user_profiles')
            ->where('user_id', $userId)
            ->lockForUpdate()
            ->first();
    }

 private function getActiveXpBoosterMultiplier(int $userId): array
{
    if (! Schema::hasTable('user_active_xp_boosters')) {
        return [
            'total_multiplier' => 1.0,
            'active_booster_count' => 0,
            'boosters' => [],
        ];
    }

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

    if ($boosters->isEmpty()) {
        return [
            'total_multiplier' => 1.0,
            'active_booster_count' => 0,
            'boosters' => [],
        ];
    }

    $totalMultiplier = (float) $boosters->sum(function ($booster) {
        return (float) $booster->multiplier;
    });

    return [
        'total_multiplier' => $totalMultiplier,
        'active_booster_count' => $boosters->count(),
        'boosters' => $boosters->map(function ($booster) {
            return [
                'id' => (int) $booster->id,
                'inventory_item_id' => $booster->inventory_item_id !== null ? (int) $booster->inventory_item_id : null,
                'name' => $booster->item_name ?: 'XP Booster',
                'multiplier' => (float) $booster->multiplier,
                'starts_at' => $booster->starts_at,
                'expires_at' => $booster->expires_at,
                'days_left' => max(0, now()->diffInDays($booster->expires_at, false)),
                'hours_left' => max(0, now()->diffInHours($booster->expires_at, false)),
            ];
        })->values()->toArray(),
    ];
}
    private function recordWalletTransaction(
        int $userId,
        string $currencyType,
        int $amount,
        string $transactionType,
        string $sourceType,
        ?int $sourceId = null,
        ?string $description = null,
        ?int $createdBy = null
    ): void {
        if (! Schema::hasTable('wallet_transactions')) {
            return;
        }

        DB::table('wallet_transactions')->insert([
            'user_id' => $userId,
            'currency_type' => $currencyType,
            'amount' => $amount,
            'transaction_type' => $transactionType,
            'source_type' => $sourceType,
            'source_id' => $sourceId,
            'description' => $description,
            'created_by' => $createdBy,
            'created_at' => now(),
        ]);
    }
}