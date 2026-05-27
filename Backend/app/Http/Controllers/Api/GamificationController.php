<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class GamificationController extends Controller
{
public function userBadges(Request $request)
{
    $user = $request->user();

    $badges = DB::table('user_badges')
        ->leftJoin('badges', 'user_badges.badge_id', '=', 'badges.id')
        ->where('user_badges.user_id', $user->id)
        ->select(
            'user_badges.id',
            'user_badges.user_id',
            'user_badges.badge_id',
            'user_badges.earned_at',
            'badges.name as badge_name',
            'badges.slug as badge_slug',
            'badges.description as badge_description',
            'badges.icon_url as badge_icon_url',
            'badges.badge_type',
            'badges.condition_key',
            'badges.condition_value',
            'badges.is_active as badge_is_active',
            'badges.display_order'
        )
        ->orderByDesc('user_badges.earned_at')
        ->get()
        ->map(function ($row) {
            return [
                'id' => $row->id,
                'user_id' => $row->user_id,
                'badge_id' => $row->badge_id,
                'earned_at' => $row->earned_at,
                'badge' => [
                    'id' => $row->badge_id,
                    'name' => $row->badge_name,
                    'slug' => $row->badge_slug,
                    'description' => $row->badge_description,
                    'icon' => null,
                    'icon_url' => $row->badge_icon_url,
                    'badge_type' => $row->badge_type,
                    'requirement_type' => $row->condition_key,
                    'requirement_value' => $row->condition_value,
                    'condition_key' => $row->condition_key,
                    'condition_value' => $row->condition_value,
                    'is_active' => (bool) $row->badge_is_active,
                    'display_order' => $row->display_order,
                ],
            ];
        });

    return response()->json($badges);
}

    public function userInventory(Request $request)
    {
        $user = $request->user();

        $inventory = DB::table('user_inventory')
            ->leftJoin('inventory_items', 'user_inventory.inventory_item_id', '=', 'inventory_items.id')
            ->where('user_inventory.user_id', $user->id)
            ->select(
                'user_inventory.*',
                'inventory_items.name as item_name',
                'inventory_items.description as item_description',
                'inventory_items.item_type',
                'inventory_items.image_url',
                'inventory_items.coin_price',
                'inventory_items.gem_price',
                'inventory_items.effect_value',
                'inventory_items.is_active as item_is_active'
            )
            ->orderByDesc('user_inventory.created_at')
            ->get()
            ->map(function ($row) {
                return [
                    'id' => $row->id,
                    'user_id' => $row->user_id,
                    'inventory_item_id' => $row->inventory_item_id,
                    'quantity' => $row->quantity,
                    'created_at' => $row->created_at,
                    'updated_at' => $row->updated_at,
                    'item' => [
                        'id' => $row->inventory_item_id,
                        'name' => $row->item_name,
                        'description' => $row->item_description,
                        'item_type' => $row->item_type,
                        'image_url' => $row->image_url,
                        'coin_price' => (int) ($row->coin_price ?? 0),
                    'gem_price' => (int) ($row->gem_price ?? 0),
                        'effect_value' => $row->effect_value,
                        'is_active' => (bool) $row->item_is_active,
                    ],
                ];
            });

        return response()->json($inventory);
    }

    public function useInventoryItem(Request $request, int $userInventoryId)
    {
        $user = $request->user();

        $usageLog = DB::transaction(function () use ($user, $userInventoryId) {
            $userInventory = DB::table('user_inventory')
                ->where('id', $userInventoryId)
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->first();

            if (! $userInventory) {
                abort(404, 'Inventory item not found.');
            }

            if ((int) $userInventory->quantity <= 0) {
                throw ValidationException::withMessages([
                    'quantity' => ['You do not have enough quantity to use this item.'],
                ]);
            }

            $item = DB::table('inventory_items')
                ->where('id', $userInventory->inventory_item_id)
                ->first();

            if (! $item || ! $item->is_active) {
                throw ValidationException::withMessages([
                    'item' => ['This item is not available.'],
                ]);
            }

            DB::table('user_inventory')
                ->where('id', $userInventory->id)
                ->update([
                    'quantity' => (int) $userInventory->quantity - 1,
                    'updated_at' => now(),
                ]);

            if ($item->item_type === 'profile_frame') {
                DB::table('user_profiles')
                    ->where('user_id', $user->id)
                    ->update([
                        'active_profile_frame_id' => $item->id,
                        'updated_at' => now(),
                    ]);
            }

            $logId = DB::table('inventory_usage_logs')->insertGetId([
                'user_id' => $user->id,
                'user_inventory_id' => $userInventory->id,
                'inventory_item_id' => $item->id,
                'item_type' => $item->item_type,
                'effect_value' => $item->effect_value,
                'used_at' => now(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return DB::table('inventory_usage_logs')->where('id', $logId)->first();
        });

        return response()->json($usageLog);
    }

    public function userStreaks(Request $request)
    {
        $streaks = DB::table('user_streaks')
            ->where('user_id', $request->user()->id)
            ->orderBy('streak_type')
            ->get();

        return response()->json($streaks);
    }

public function badges()
{
    $badges = DB::table('badges')
        ->where('is_active', 1)
        ->orderBy('display_order')
        ->orderBy('name')
        ->get()
        ->map(function ($badge) {
            return [
                'id' => $badge->id,
                'name' => $badge->name,
                'slug' => $badge->slug,
                'description' => $badge->description,
                'icon' => null,
                'icon_url' => $badge->icon_url,
                'badge_type' => $badge->badge_type,
                'requirement_type' => $badge->condition_key,
                'requirement_value' => $badge->condition_value,
                'condition_key' => $badge->condition_key,
                'condition_value' => $badge->condition_value,
                'is_active' => (bool) $badge->is_active,
                'display_order' => $badge->display_order,
            ];
        });

    return response()->json($badges);
}
    public function inventoryItems()
    {
        $items = DB::table('inventory_items')
            ->where('is_active', 1)
            ->orderBy('item_type')
            ->orderBy('name')
            ->get();

        return response()->json($items);
    }

    public function levelRewards()
    {
        $rewards = DB::table('level_rewards')
            ->where('is_active', 1)
            ->orderBy('level')
            ->get();

        return response()->json($rewards);
    }

    public function claimLevelReward(Request $request, int $levelRewardId)
    {
        $user = $request->user();

        $claim = DB::transaction(function () use ($user, $levelRewardId) {
            $reward = DB::table('level_rewards')
                ->where('id', $levelRewardId)
                ->where('is_active', 1)
                ->first();

            if (! $reward) {
                abort(404, 'Level reward not found.');
            }

            $profile = DB::table('user_profiles')
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->first();

            if (! $profile) {
                abort(404, 'User profile not found.');
            }

            if ((int) $profile->current_level < (int) $reward->level) {
                throw ValidationException::withMessages([
                    'level' => ['Your level is not high enough to claim this reward.'],
                ]);
            }

            $alreadyClaimed = DB::table('user_reward_claims')
                ->where('user_id', $user->id)
                ->where('level_reward_id', $reward->id)
                ->exists();

            if ($alreadyClaimed) {
                throw ValidationException::withMessages([
                    'reward' => ['You already claimed this reward.'],
                ]);
            }

            DB::table('user_reward_claims')->insert([
                'user_id' => $user->id,
                'level_reward_id' => $reward->id,
                'claimed_at' => now(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            $coinsReward = (int) ($reward->coins_reward ?? 0);
            $gemsReward = (int) ($reward->gems_reward ?? 0);

            if ($coinsReward > 0 || $gemsReward > 0) {
                DB::table('user_profiles')
                    ->where('user_id', $user->id)
                    ->update([
                        'coins' => (int) $profile->coins + $coinsReward,
                        'gems' => (int) $profile->gems + $gemsReward,
                        'updated_at' => now(),
                    ]);
            }

            if ($coinsReward > 0) {
                DB::table('wallet_transactions')->insert([
                    'user_id' => $user->id,
                    'currency_type' => 'coins',
                    'amount' => $coinsReward,
                    'transaction_type' => 'earn',
                    'source_type' => 'level_reward',
                    'source_id' => $reward->id,
                    'description' => 'Claimed level reward coins',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            if ($gemsReward > 0) {
                DB::table('wallet_transactions')->insert([
                    'user_id' => $user->id,
                    'currency_type' => 'gems',
                    'amount' => $gemsReward,
                    'transaction_type' => 'earn',
                    'source_type' => 'level_reward',
                    'source_id' => $reward->id,
                    'description' => 'Claimed level reward gems',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            if (! empty($reward->inventory_item_id)) {
                $existingInventory = DB::table('user_inventory')
                    ->where('user_id', $user->id)
                    ->where('inventory_item_id', $reward->inventory_item_id)
                    ->first();

                if ($existingInventory) {
                    DB::table('user_inventory')
                        ->where('id', $existingInventory->id)
                        ->update([
                            'quantity' => (int) $existingInventory->quantity + 1,
                            'updated_at' => now(),
                        ]);
                } else {
                    DB::table('user_inventory')->insert([
                        'user_id' => $user->id,
                        'inventory_item_id' => $reward->inventory_item_id,
                        'quantity' => 1,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }

            return DB::table('user_reward_claims')
                ->where('user_id', $user->id)
                ->where('level_reward_id', $reward->id)
                ->first();
        });

        return response()->json($claim, 201);
    }

    public function xpTransactions(Request $request)
    {
        $transactions = DB::table('xp_transactions')
            ->where('user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->limit(50)
            ->get();

        return response()->json($transactions);
    }

    public function walletTransactions(Request $request)
    {
        $transactions = DB::table('wallet_transactions')
            ->where('user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->limit(50)
            ->get();

        return response()->json($transactions);
    }
    public function claimableBadges(Request $request)
{
    $user = $request->user();

    $earnedBadgeIds = DB::table('user_badges')
        ->where('user_id', $user->id)
        ->pluck('badge_id')
        ->map(fn ($id) => (int) $id)
        ->toArray();

    $badges = DB::table('badges')
        ->where('is_active', 1)
        ->where('is_backward_claimable', 1)
        ->when(! empty($earnedBadgeIds), function ($query) use ($earnedBadgeIds) {
            $query->whereNotIn('id', $earnedBadgeIds);
        })
        ->orderBy('display_order')
        ->orderBy('condition_value')
        ->get()
        ->map(function ($badge) use ($user) {
            $progress = $this->getBadgeProgress($user->id, $badge->condition_key);
            $isClaimable = $progress >= (int) $badge->condition_value;

            $rewards = DB::table('badge_reward_items')
                ->where('badge_id', $badge->id)
                ->get();

            return [
                'id' => (int) $badge->id,
                'name' => $badge->name,
                'slug' => $badge->slug,
                'description' => $badge->description,
                'icon_url' => $badge->icon_url,
                'badge_type' => $badge->badge_type,
                'condition_key' => $badge->condition_key,
                'condition_value' => (int) $badge->condition_value,
                'progress' => $progress,
                'is_claimable' => $isClaimable,
                'is_backward_claimable' => (bool) $badge->is_backward_claimable,
                'rewards' => $rewards,
            ];
        })
        ->values();

    return response()->json($badges);
}

public function claimBadge(Request $request, int $badgeId)
{
    $user = $request->user();

    $result = DB::transaction(function () use ($user, $badgeId) {
        $badge = DB::table('badges')
            ->where('id', $badgeId)
            ->where('is_active', 1)
            ->lockForUpdate()
            ->first();

        if (! $badge) {
            abort(404, 'Badge not found.');
        }

        $alreadyEarned = DB::table('user_badges')
            ->where('user_id', $user->id)
            ->where('badge_id', $badge->id)
            ->exists();

        if ($alreadyEarned) {
            throw ValidationException::withMessages([
                'badge' => ['You already claimed this badge.'],
            ]);
        }

        $progress = $this->getBadgeProgress($user->id, $badge->condition_key);

        if ($progress < (int) $badge->condition_value) {
            throw ValidationException::withMessages([
                'badge' => ['You do not meet the badge requirement yet.'],
            ]);
        }

        $userBadgeId = DB::table('user_badges')->insertGetId([
            'user_id' => $user->id,
            'badge_id' => $badge->id,
            'earned_at' => now(),
        ]);

        $rewards = DB::table('badge_reward_items')
            ->where('badge_id', $badge->id)
            ->get();

        foreach ($rewards as $reward) {
            $this->grantBadgeReward($user->id, $reward);
        }

        $profile = DB::table('user_profiles')
            ->where('user_id', $user->id)
            ->first();

        return [
            'message' => 'Badge claimed successfully.',
            'user_badge_id' => $userBadgeId,
            'badge' => [
                'id' => (int) $badge->id,
                'name' => $badge->name,
                'badge_type' => $badge->badge_type,
                'condition_key' => $badge->condition_key,
                'condition_value' => (int) $badge->condition_value,
            ],
            'rewards' => $rewards,
            'profile' => [
                'coins' => $profile ? (int) $profile->coins : 0,
                'gems' => $profile ? (int) $profile->gems : 0,
                'current_level' => $profile ? (int) $profile->current_level : 1,
            ],
        ];
    });

    return response()->json($result);
}

private function getBadgeProgress(int $userId, string $conditionKey): int
{
    if ($conditionKey === 'level') {
        return (int) DB::table('user_profiles')
            ->where('user_id', $userId)
            ->value('current_level');
    }

    if ($conditionKey === 'completed_habits') {
        return $this->getCompletedHabitCount($userId);
    }

    if ($conditionKey === 'completed_challenges') {
        return $this->getCompletedChallengeCount($userId);
    }

    if ($conditionKey === 'login_streak') {
        return $this->getLoginStreakCount($userId);
    }

    return 0;
}

private function getCompletedHabitCount(int $userId): int
{
    if (Schema::hasTable('user_habit_schedules') && Schema::hasColumn('user_habit_schedules', 'status')) {
        return (int) DB::table('user_habit_schedules')
            ->where('user_id', $userId)
            ->whereIn('status', ['done', 'completed'])
            ->count();
    }

    if (Schema::hasTable('user_daily_habits') && Schema::hasColumn('user_daily_habits', 'is_completed')) {
        return (int) DB::table('user_daily_habits')
            ->where('user_id', $userId)
            ->where('is_completed', 1)
            ->count();
    }

    if (Schema::hasTable('habit_logs') && Schema::hasColumn('habit_logs', 'status')) {
        return (int) DB::table('habit_logs')
            ->where('user_id', $userId)
            ->whereIn('status', ['done', 'completed'])
            ->count();
    }

    return 0;
}

private function getCompletedChallengeCount(int $userId): int
{
    if (Schema::hasTable('challenge_participants') && Schema::hasColumn('challenge_participants', 'status')) {
        return (int) DB::table('challenge_participants')
            ->where('user_id', $userId)
            ->whereIn('status', ['completed', 'done'])
            ->count();
    }

    if (Schema::hasTable('user_challenges') && Schema::hasColumn('user_challenges', 'status')) {
        return (int) DB::table('user_challenges')
            ->where('user_id', $userId)
            ->whereIn('status', ['completed', 'done'])
            ->count();
    }

    return 0;
}

private function getLoginStreakCount(int $userId): int
{
    if (Schema::hasTable('user_streaks')) {
        $query = DB::table('user_streaks')->where('user_id', $userId);

        if (Schema::hasColumn('user_streaks', 'streak_type')) {
            $query->whereIn('streak_type', ['login', 'login_streak']);
        }

        if (Schema::hasColumn('user_streaks', 'current_streak')) {
            return (int) $query->max('current_streak');
        }

        if (Schema::hasColumn('user_streaks', 'streak_count')) {
            return (int) $query->max('streak_count');
        }
    }

    return 0;
}

private function grantBadgeReward(int $userId, object $reward): void
{
    if ($reward->reward_type === 'coins') {
        $amount = (int) ($reward->reward_value ?? 0);

        DB::table('user_profiles')
            ->where('user_id', $userId)
            ->increment('coins', $amount, ['updated_at' => now()]);

        $this->recordWalletTransaction(
            $userId,
            'coins',
            $amount,
            'earned',
            'badge_reward',
            (int) $reward->id,
            'Badge reward: coins'
        );

        return;
    }

    if ($reward->reward_type === 'gems') {
        $amount = (int) ($reward->reward_value ?? 0);

        DB::table('user_profiles')
            ->where('user_id', $userId)
            ->increment('gems', $amount, ['updated_at' => now()]);

        $this->recordWalletTransaction(
            $userId,
            'gems',
            $amount,
            'earned',
            'badge_reward',
            (int) $reward->id,
            'Badge reward: gems'
        );

        return;
    }

    if ($reward->reward_type === 'xp_booster') {
        $itemId = $this->createRewardInventoryItemIfNeeded([
            'name' => $reward->reward_name ?: "{$reward->booster_multiplier}x XP Booster",
            'item_type' => 'xp_booster',
            'effect_type' => 'xp_multiplier',
            'effect_value' => $reward->booster_multiplier ?: 2,
            'duration_minutes' => ((int) ($reward->booster_duration_days ?: 1)) * 1440,
            'image_url' => null,
            'description' => $reward->description,
        ]);

        $this->addInventoryItem($userId, $itemId, 1);
        return;
    }

    if ($reward->reward_type === 'streak_restore') {
        $itemId = $this->createRewardInventoryItemIfNeeded([
            'name' => $reward->reward_name ?: 'Streak Restore',
            'item_type' => 'streak_restore',
            'effect_type' => 'restore_streak',
            'effect_value' => 1,
            'duration_minutes' => null,
            'image_url' => null,
            'description' => $reward->description,
        ]);

        $this->addInventoryItem($userId, $itemId, (int) ($reward->quantity ?: 1));
        return;
    }

    if ($reward->reward_type === 'coupon') {
        $itemId = $this->createRewardInventoryItemIfNeeded([
            'name' => $reward->coupon_name ?: 'Coupon',
            'item_type' => 'coupon',
            'effect_type' => 'discount',
            'effect_value' => null,
            'duration_minutes' => null,
            'image_url' => $reward->coupon_image_url,
            'description' => $reward->coupon_description,
        ]);

        $this->addInventoryItem($userId, $itemId, 1);
    }
}

private function createRewardInventoryItemIfNeeded(array $data): int
{
    $slugBase = Str::slug($data['name']);

    if ($slugBase === '') {
        $slugBase = 'reward-item';
    }

    $existing = DB::table('inventory_items')
        ->where('slug', $slugBase)
        ->first();

    if ($existing) {
        return (int) $existing->id;
    }

    $slug = $slugBase;
    $counter = 1;

    while (DB::table('inventory_items')->where('slug', $slug)->exists()) {
        $slug = "{$slugBase}-{$counter}";
        $counter++;
    }

    return DB::table('inventory_items')->insertGetId([
        'name' => $data['name'],
        'slug' => $slug,
        'item_type' => $data['item_type'],
        'effect_type' => $data['effect_type'],
        'effect_value' => $data['effect_value'],
        'duration_minutes' => $data['duration_minutes'],
        'image_url' => $data['image_url'],
        'description' => $data['description'],
        'is_active' => 1,
        'is_purchasable' => 0,
        'coin_price' => 0,
        'gem_price' => 0,
        'stock_quantity' => null,
        'max_purchase_per_user' => null,
        'created_by' => null,
        'updated_by' => null,
        'created_at' => now(),
        'updated_at' => now(),
    ]);
}

private function addInventoryItem(int $userId, int $inventoryItemId, int $quantity): void
{
    $existing = DB::table('user_inventory')
        ->where('user_id', $userId)
        ->where('inventory_item_id', $inventoryItemId)
        ->first();

    if ($existing) {
        DB::table('user_inventory')
            ->where('id', $existing->id)
            ->update([
                'quantity' => (int) $existing->quantity + $quantity,
                'updated_at' => now(),
            ]);

        return;
    }

    DB::table('user_inventory')->insert([
        'user_id' => $userId,
        'inventory_item_id' => $inventoryItemId,
        'quantity' => $quantity,
        'expires_at' => null,
        'created_at' => now(),
        'updated_at' => now(),
    ]);
}

private function recordWalletTransaction(
    int $userId,
    string $currencyType,
    int $amount,
    string $transactionType,
    string $sourceType,
    int $sourceId,
    string $description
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
        'created_by' => null,
        'created_at' => now(),
    ]);
}
}