<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class MilestoneRewardController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $profile = DB::table('user_profiles')
            ->where('user_id', $user->id)
            ->first();

        $milestones = DB::table('reward_milestones')
            ->where('is_active', 1)
            ->orderBy('milestone_type')
            ->orderBy('requirement_value')
            ->get();

        $claimedMilestoneIds = DB::table('user_milestone_claims')
            ->where('user_id', $user->id)
            ->pluck('reward_milestone_id')
            ->toArray();

        $result = $milestones->map(function ($milestone) use ($user, $profile, $claimedMilestoneIds) {
            $isEligible = $this->isUserEligibleForMilestone($user->id, $milestone, $profile);
            $isClaimed = in_array($milestone->id, $claimedMilestoneIds, true);

            $rewards = DB::table('milestone_reward_items')
                ->where('reward_milestone_id', $milestone->id)
                ->get();

            return [
                'id' => (int) $milestone->id,
                'name' => $milestone->name,
                'slug' => $milestone->slug,
                'description' => $milestone->description,
                'milestone_type' => $milestone->milestone_type,
                'requirement_value' => (int) $milestone->requirement_value,
                'is_active' => (bool) $milestone->is_active,
                'is_backward_claimable' => (bool) $milestone->is_backward_claimable,
                'is_eligible' => $isEligible,
                'is_claimed' => $isClaimed,
                'can_claim' => $isEligible && ! $isClaimed,
                'rewards' => $rewards->map(fn ($reward) => $this->formatRewardItem($reward))->values(),
                'created_at' => $milestone->created_at,
                'updated_at' => $milestone->updated_at,
            ];
        });

        return response()->json($result);
    }

    public function store(Request $request)
    {
        $admin = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
            'milestone_type' => [
                'required',
                'string',
                'in:level,login_streak,habit_completion,badge_earned,challenge_completion,special_event',
            ],
            'requirement_value' => ['required', 'integer', 'min:1'],
            'is_backward_claimable' => ['nullable', 'boolean'],
            'rewards' => ['required', 'array', 'min:1'],
            'rewards.*.reward_type' => [
                'required',
                'string',
                'in:coins,gems,coupon,xp_booster,streak_restore,profile_frame,badge,inventory_item',
            ],
            'rewards.*.reward_name' => ['nullable', 'string', 'max:150'],
            'rewards.*.reward_value' => ['nullable', 'integer', 'min:0'],
            'rewards.*.inventory_item_id' => ['nullable', 'integer'],
            'rewards.*.quantity' => ['nullable', 'integer', 'min:1'],
            'rewards.*.booster_multiplier' => ['nullable', 'numeric', 'in:1.5,2,2.5,3'],
            'rewards.*.booster_duration_days' => ['nullable', 'integer', 'min:1', 'max:7'],
            'rewards.*.description' => ['nullable', 'string', 'max:255'],
        ]);

        $milestoneId = DB::transaction(function () use ($validated, $admin) {
            $slug = $this->generateUniqueMilestoneSlug($validated['name']);

            $milestoneId = DB::table('reward_milestones')->insertGetId([
                'name' => $validated['name'],
                'slug' => $slug,
                'description' => $validated['description'] ?? null,
                'milestone_type' => $validated['milestone_type'],
                'requirement_value' => $validated['requirement_value'],
                'is_active' => 1,
                'is_backward_claimable' => $validated['is_backward_claimable'] ?? 1,
                'created_by' => $admin->id,
                'updated_by' => $admin->id,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            foreach ($validated['rewards'] as $reward) {
                DB::table('milestone_reward_items')->insert([
                    'reward_milestone_id' => $milestoneId,
                    'reward_type' => $reward['reward_type'],
                    'reward_name' => $reward['reward_name'] ?? null,
                    'reward_value' => $reward['reward_value'] ?? null,
                    'inventory_item_id' => $reward['inventory_item_id'] ?? null,
                    'quantity' => $reward['quantity'] ?? 1,
                    'booster_multiplier' => $reward['booster_multiplier'] ?? null,
                    'booster_duration_days' => $reward['booster_duration_days'] ?? null,
                    'description' => $reward['description'] ?? null,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            return $milestoneId;
        });

        return response()->json([
            'message' => 'Milestone created successfully.',
            'milestone_id' => $milestoneId,
        ], 201);
    }

    public function claim(Request $request, int $milestoneId)
    {
        $user = $request->user();

        $result = DB::transaction(function () use ($user, $milestoneId) {
            $milestone = DB::table('reward_milestones')
                ->where('id', $milestoneId)
                ->where('is_active', 1)
                ->lockForUpdate()
                ->first();

            if (! $milestone) {
                abort(404, 'Milestone not found.');
            }

            $alreadyClaimed = DB::table('user_milestone_claims')
                ->where('user_id', $user->id)
                ->where('reward_milestone_id', $milestoneId)
                ->exists();

            if ($alreadyClaimed) {
                throw ValidationException::withMessages([
                    'milestone' => ['You already claimed this milestone.'],
                ]);
            }

            $profile = DB::table('user_profiles')
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->first();

            if (! $this->isUserEligibleForMilestone($user->id, $milestone, $profile)) {
                throw ValidationException::withMessages([
                    'milestone' => ['You have not met this milestone requirement yet.'],
                ]);
            }

            $rewardItems = DB::table('milestone_reward_items')
                ->where('reward_milestone_id', $milestoneId)
                ->get();

            $appliedRewards = [];

            foreach ($rewardItems as $rewardItem) {
                $appliedRewards[] = $this->applyRewardToUser($user->id, $rewardItem, 'milestone_reward', $milestoneId);
            }

            DB::table('user_milestone_claims')->insert([
                'user_id' => $user->id,
                'reward_milestone_id' => $milestoneId,
                'claimed_at' => now(),
            ]);

            $updatedProfile = DB::table('user_profiles')
                ->where('user_id', $user->id)
                ->first();

            return [
                'message' => 'Milestone reward claimed successfully.',
                'milestone_id' => $milestoneId,
                'applied_rewards' => $appliedRewards,
                'profile' => [
                    'total_xp' => (int) $updatedProfile->total_xp,
                    'current_level' => (int) $updatedProfile->current_level,
                    'coins' => (int) $updatedProfile->coins,
                    'gems' => (int) $updatedProfile->gems,
                ],
            ];
        });

        return response()->json($result);
    }

    private function isUserEligibleForMilestone(int $userId, object $milestone, ?object $profile): bool
    {
        $requirement = (int) $milestone->requirement_value;

        return match ($milestone->milestone_type) {
            'level' => $profile && (int) $profile->current_level >= $requirement,

            'login_streak' => DB::table('user_streaks')
                ->where('user_id', $userId)
                ->where('streak_type', 'global')
                ->where('current_streak', '>=', $requirement)
                ->exists(),

            'habit_completion' => DB::table('user_habit_schedule_items')
                ->where('user_id', $userId)
                ->where('status', 'completed')
                ->count() >= $requirement,

            'badge_earned' => DB::table('user_badges')
                ->where('user_id', $userId)
                ->count() >= $requirement,

            'challenge_completion' => DB::table('challenge_participants')
                ->where('user_id', $userId)
                ->where('status', 'completed')
                ->count() >= $requirement,

            'special_event' => false,

            default => false,
        };
    }

    private function applyRewardToUser(int $userId, object $rewardItem, string $sourceType, int $sourceId): array
    {
        $quantity = (int) ($rewardItem->quantity ?? 1);

        if ($rewardItem->reward_type === 'coins') {
            $amount = (int) ($rewardItem->reward_value ?? 0);

            DB::table('user_profiles')
                ->where('user_id', $userId)
                ->increment('coins', $amount);

            $this->recordWalletTransaction($userId, 'coins', $amount, $sourceType, $sourceId, 'Milestone coin reward');

            return ['type' => 'coins', 'amount' => $amount];
        }

        if ($rewardItem->reward_type === 'gems') {
            $amount = (int) ($rewardItem->reward_value ?? 0);

            DB::table('user_profiles')
                ->where('user_id', $userId)
                ->increment('gems', $amount);

            $this->recordWalletTransaction($userId, 'gems', $amount, $sourceType, $sourceId, 'Milestone gem reward');

            return ['type' => 'gems', 'amount' => $amount];
        }

        if ($rewardItem->reward_type === 'xp_booster') {
            DB::table('user_active_xp_boosters')->insert([
                'user_id' => $userId,
                'inventory_item_id' => $rewardItem->inventory_item_id,
                'multiplier' => $rewardItem->booster_multiplier ?? 2,
                'starts_at' => now(),
                'expires_at' => now()->addDays((int) ($rewardItem->booster_duration_days ?? 1)),
                'source_type' => $sourceType,
                'source_id' => $sourceId,
                'is_active' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return [
                'type' => 'xp_booster',
                'multiplier' => (float) ($rewardItem->booster_multiplier ?? 2),
                'duration_days' => (int) ($rewardItem->booster_duration_days ?? 1),
            ];
        }

        if (in_array($rewardItem->reward_type, ['coupon', 'streak_restore', 'profile_frame', 'inventory_item', 'badge'], true)) {
            if ($rewardItem->inventory_item_id) {
                $this->addInventoryItem($userId, (int) $rewardItem->inventory_item_id, $quantity);

                return [
                    'type' => $rewardItem->reward_type,
                    'inventory_item_id' => (int) $rewardItem->inventory_item_id,
                    'quantity' => $quantity,
                ];
            }

            return [
                'type' => $rewardItem->reward_type,
                'name' => $rewardItem->reward_name,
                'value' => $rewardItem->reward_value,
            ];
        }

        return [
            'type' => $rewardItem->reward_type,
            'message' => 'Reward type recorded but not applied.',
        ];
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
        string $sourceType,
        int $sourceId,
        string $description
    ): void {
        DB::table('wallet_transactions')->insert([
            'user_id' => $userId,
            'currency_type' => $currencyType,
            'amount' => $amount,
            'transaction_type' => 'reward_claim',
            'source_type' => $sourceType,
            'source_id' => $sourceId,
            'description' => $description,
            'created_by' => null,
            'created_at' => now(),
        ]);
    }

    private function generateUniqueMilestoneSlug(string $name): string
    {
        $baseSlug = Str::slug($name);

        if ($baseSlug === '') {
            $baseSlug = 'milestone';
        }

        $slug = $baseSlug;
        $counter = 1;

        while (DB::table('reward_milestones')->where('slug', $slug)->exists()) {
            $slug = $baseSlug . '-' . $counter;
            $counter++;
        }

        return $slug;
    }

    private function formatRewardItem(object $reward): array
    {
        return [
            'id' => (int) $reward->id,
            'reward_milestone_id' => (int) $reward->reward_milestone_id,
            'reward_type' => $reward->reward_type,
            'reward_name' => $reward->reward_name,
            'reward_value' => $reward->reward_value !== null ? (int) $reward->reward_value : null,
            'inventory_item_id' => $reward->inventory_item_id !== null ? (int) $reward->inventory_item_id : null,
            'quantity' => (int) $reward->quantity,
            'booster_multiplier' => $reward->booster_multiplier !== null ? (float) $reward->booster_multiplier : null,
            'booster_duration_days' => $reward->booster_duration_days !== null ? (int) $reward->booster_duration_days : null,
            'description' => $reward->description,
        ];
    }
}