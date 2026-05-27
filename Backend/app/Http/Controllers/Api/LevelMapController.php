<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class LevelMapController extends Controller
{
    public function index(Request $request)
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

        $currentLevel = (int) $profile->current_level;
        $totalXp = (int) $profile->total_xp;
        $currentLevelXp = $totalXp % 1000;

        $startLevel = 1;
        $endLevel = $currentLevel + 100;

        $levelMilestones = DB::table('reward_milestones')
            ->where('is_active', 1)
            ->where('milestone_type', 'level')
            ->whereBetween('requirement_value', [$startLevel, $endLevel])
            ->get()
            ->groupBy('requirement_value');

        $claimedMilestoneIds = DB::table('user_milestone_claims')
            ->where('user_id', $user->id)
            ->pluck('reward_milestone_id')
            ->toArray();

        $nodes = [];

        for ($level = $startLevel; $level <= $endLevel; $level++) {
            $baseRewards = [
                [
                    'reward_type' => 'coins',
                    'reward_name' => 'Level Up Coins',
                    'reward_value' => 50,
                    'description' => '50 coins for reaching this level.',
                    'is_base_reward' => true,
                ],
            ];

            if ($level % 5 === 0) {
                $baseRewards[] = [
                    'reward_type' => 'gems',
                    'reward_name' => '5-Level Gem Bonus',
                    'reward_value' => 5,
                    'description' => '5 gems for every 5 levels.',
                    'is_base_reward' => true,
                ];
            }

            $milestones = ($levelMilestones[$level] ?? collect())->map(function ($milestone) use ($user, $claimedMilestoneIds, $currentLevel) {
                $rewards = DB::table('milestone_reward_items')
                    ->where('reward_milestone_id', $milestone->id)
                    ->get()
                    ->map(function ($reward) {
                        return [
                            'id' => (int) $reward->id,
                            'reward_type' => $reward->reward_type,
                            'reward_name' => $reward->reward_name,
                            'reward_value' => $reward->reward_value !== null ? (int) $reward->reward_value : null,
                            'inventory_item_id' => $reward->inventory_item_id !== null ? (int) $reward->inventory_item_id : null,
                            'quantity' => (int) $reward->quantity,
                            'booster_multiplier' => $reward->booster_multiplier !== null ? (float) $reward->booster_multiplier : null,
                            'booster_duration_days' => $reward->booster_duration_days !== null ? (int) $reward->booster_duration_days : null,
                            'description' => $reward->description,
                            'is_base_reward' => false,
                        ];
                    })
                    ->values();

                $isClaimed = in_array($milestone->id, $claimedMilestoneIds, true);
                $isEligible = $currentLevel >= (int) $milestone->requirement_value;

                return [
                    'id' => (int) $milestone->id,
                    'name' => $milestone->name,
                    'slug' => $milestone->slug,
                    'description' => $milestone->description,
                    'milestone_type' => $milestone->milestone_type,
                    'requirement_value' => (int) $milestone->requirement_value,
                    'is_backward_claimable' => (bool) $milestone->is_backward_claimable,
                    'is_eligible' => $isEligible,
                    'is_claimed' => $isClaimed,
                    'can_claim' => $isEligible && ! $isClaimed,
                    'rewards' => $rewards,
                ];
            })->values();

            $hasClaimableReward = $milestones->contains(fn ($milestone) => $milestone['can_claim'] === true);

            $nodes[] = [
                'level' => $level,
                'required_total_xp' => ($level - 1) * 1000,
                'is_reached' => $level <= $currentLevel,
                'is_current' => $level === $currentLevel,
                'is_future' => $level > $currentLevel,
                'is_future_limit_edge' => $level > ($currentLevel + 90),
                'base_rewards' => $baseRewards,
                'milestones' => $milestones,
                'has_claimable_reward' => $hasClaimableReward,
            ];
        }

        $firstUnclaimed = collect($nodes)
            ->first(function ($node) {
                return $node['has_claimable_reward'] === true;
            });

        return response()->json([
            'current_level' => $currentLevel,
            'total_xp' => $totalXp,
            'current_level_xp' => $currentLevelXp,
            'xp_to_next_level' => 1000 - $currentLevelXp,
            'start_level' => $startLevel,
            'end_level' => $endLevel,
            'future_level_limit' => $currentLevel + 100,
            'first_unclaimed_level' => $firstUnclaimed['level'] ?? null,
            'nodes' => $nodes,
        ]);
    }
}