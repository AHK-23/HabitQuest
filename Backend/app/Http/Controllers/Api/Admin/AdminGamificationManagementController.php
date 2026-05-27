<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AdminGamificationManagementController extends Controller
{
    public function index()
    {
        $badges = DB::table('badges')
            ->orderBy('display_order')
            ->orderByDesc('created_at')
            ->get()
            ->map(function ($badge) {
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
                    'is_active' => (bool) $badge->is_active,
                    'is_backward_claimable' => isset($badge->is_backward_claimable)
                        ? (bool) $badge->is_backward_claimable
                        : true,
                    'display_order' => isset($badge->display_order)
                        ? (int) $badge->display_order
                        : 0,
                    'created_by' => $badge->created_by ? (int) $badge->created_by : null,
                    'updated_by' => $badge->updated_by ? (int) $badge->updated_by : null,
                    'created_at' => $badge->created_at,
                    'updated_at' => $badge->updated_at,
                    'rewards' => $rewards,
                ];
            });

        $milestones = DB::table('reward_milestones')
            ->orderBy('milestone_type')
            ->orderBy('requirement_value')
            ->get()
            ->map(function ($milestone) {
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
                    'created_by' => $milestone->created_by ? (int) $milestone->created_by : null,
                    'updated_by' => $milestone->updated_by ? (int) $milestone->updated_by : null,
                    'created_at' => $milestone->created_at,
                    'updated_at' => $milestone->updated_at,
                    'rewards' => $rewards,
                ];
            });

        $inventoryRewardItems = DB::table('inventory_items')
            ->where('is_active', 1)
            ->select(
                'id',
                'name',
                'item_type',
                'effect_type',
                'effect_value',
                'duration_minutes',
                'image_url'
            )
            ->orderBy('name')
            ->get();

        return response()->json([
            'badges' => $badges,
            'milestones' => $milestones,
            'inventory_reward_items' => $inventoryRewardItems,
        ]);
    }

    public function createBadge(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
            'icon_url' => ['nullable', 'string', 'max:500'],

            'badge_type' => [
                'required',
                Rule::in([
                    'login_streak',
                    'habit_completion',
                    'level_milestone',
                    'challenge_completion',
                ]),
            ],

            'required_amount' => ['required', 'integer', 'min:1'],
            'is_active' => ['nullable', 'boolean'],
            'is_backward_claimable' => ['nullable', 'boolean'],

            'reward' => ['nullable', 'array'],
            'reward.reward_type' => [
                'nullable',
                Rule::in([
                    'coins',
                    'gems',
                    'xp_booster',
                    'streak_restore',
                    'coupon',
                ]),
            ],
            'reward.amount' => ['nullable', 'integer', 'min:1'],
            'reward.booster_multiplier' => ['nullable', 'numeric', 'in:1.5,2,3,4,5'],
            'reward.booster_duration_days' => ['nullable', 'integer', 'min:1', 'max:7'],
            'reward.coupon_name' => ['nullable', 'string', 'max:150'],
            'reward.coupon_description' => ['nullable', 'string'],
            'reward.coupon_image_url' => ['nullable', 'string', 'max:500'],
        ]);

        $conditionKey = $this->conditionKeyForBadgeType($validated['badge_type']);
        $conditionValue = (int) $validated['required_amount'];

        $badgeId = DB::transaction(function () use ($request, $validated, $conditionKey, $conditionValue) {
            $badgeId = DB::table('badges')->insertGetId([
                'name' => $validated['name'],
                'slug' => $this->uniqueSlug('badges', $validated['name']),
                'description' => $validated['description'] ?? null,
                'icon_url' => $validated['icon_url'] ?? null,
                'badge_type' => $validated['badge_type'],
                'condition_key' => $conditionKey,
                'condition_value' => $conditionValue,
                'is_active' => $validated['is_active'] ?? 1,
                'is_backward_claimable' => $validated['is_backward_claimable'] ?? 1,
                'display_order' => 0,
                'created_by' => $request->user()->id,
                'updated_by' => $request->user()->id,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            if (! empty($validated['reward']) && ! empty($validated['reward']['reward_type'])) {
                $reward = $validated['reward'];

                DB::table('badge_reward_items')->insert([
                    'badge_id' => $badgeId,
                    'reward_type' => $reward['reward_type'],
                    'reward_name' => $this->rewardName($reward),
                    'reward_value' => $this->rewardValue($reward),
                    'quantity' => $this->rewardQuantity($reward),
                    'booster_multiplier' => $reward['reward_type'] === 'xp_booster'
                        ? ($reward['booster_multiplier'] ?? 2)
                        : null,
                    'booster_duration_days' => $reward['reward_type'] === 'xp_booster'
                        ? ($reward['booster_duration_days'] ?? 1)
                        : null,
                    'coupon_name' => $reward['reward_type'] === 'coupon'
                        ? ($reward['coupon_name'] ?? null)
                        : null,
                    'coupon_description' => $reward['reward_type'] === 'coupon'
                        ? ($reward['coupon_description'] ?? null)
                        : null,
                    'coupon_image_url' => $reward['reward_type'] === 'coupon'
                        ? ($reward['coupon_image_url'] ?? null)
                        : null,
                    'description' => $this->rewardDescription($reward),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            return $badgeId;
        });

        $this->writeAuditLog(
            $request,
            'create_badge',
            'badge',
            $badgeId,
            "Created badge {$validated['name']}.",
            $validated
        );

        return response()->json([
            'message' => 'Badge created successfully.',
            'badge_id' => $badgeId,
        ], 201);
    }

    public function createMilestone(Request $request)
    {
        $validated = $request->validate([
            'level_required' => ['required', 'integer', 'min:1'],
            'is_backward_claimable' => ['nullable', 'boolean'],
            'is_active' => ['nullable', 'boolean'],

            'rewards' => ['required', 'array', 'min:1'],
            'rewards.*.reward_type' => [
                'required',
                Rule::in([
                    'coins',
                    'gems',
                    'xp_booster',
                    'streak_restore',
                    'coupon',
                ]),
            ],
            'rewards.*.amount' => ['nullable', 'integer', 'min:1'],
            'rewards.*.booster_multiplier' => ['nullable', 'numeric', 'in:1.5,2,3,4,5'],
            'rewards.*.booster_duration_days' => ['nullable', 'integer', 'min:1', 'max:7'],
            'rewards.*.coupon_name' => ['nullable', 'string', 'max:150'],
            'rewards.*.coupon_description' => ['nullable', 'string'],
            'rewards.*.coupon_image_url' => ['nullable', 'string', 'max:500'],
        ]);

        $levelRequired = (int) $validated['level_required'];
        $milestoneName = "Level {$levelRequired} Milestone Reward";

        $milestoneId = DB::transaction(function () use ($request, $validated, $levelRequired, $milestoneName) {
            $milestoneId = DB::table('reward_milestones')->insertGetId([
                'name' => $milestoneName,
                'slug' => $this->uniqueSlug('reward_milestones', $milestoneName),
                'description' => "Reward for reaching level {$levelRequired}.",
                'milestone_type' => 'level',
                'requirement_value' => $levelRequired,
                'is_active' => $validated['is_active'] ?? 1,
                'is_backward_claimable' => $validated['is_backward_claimable'] ?? 1,
                'created_by' => $request->user()->id,
                'updated_by' => $request->user()->id,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            foreach ($validated['rewards'] as $reward) {
                DB::table('milestone_reward_items')->insert([
                    'reward_milestone_id' => $milestoneId,
                    'reward_type' => $this->mapRewardTypeForMilestone($reward['reward_type']),
                    'reward_name' => $this->rewardName($reward),
                    'reward_value' => $this->rewardValue($reward),
                    'inventory_item_id' => null,
                    'quantity' => $this->rewardQuantity($reward),
                    'booster_multiplier' => $reward['reward_type'] === 'xp_booster'
                        ? ($reward['booster_multiplier'] ?? 2)
                        : null,
                    'booster_duration_days' => $reward['reward_type'] === 'xp_booster'
                        ? ($reward['booster_duration_days'] ?? 1)
                        : null,
                    'description' => $this->rewardDescription($reward),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            return $milestoneId;
        });

        $this->writeAuditLog(
            $request,
            'create_milestone_reward',
            'reward_milestone',
            $milestoneId,
            "Created level {$levelRequired} milestone reward.",
            $validated
        );

        return response()->json([
            'message' => 'Milestone reward created successfully.',
            'milestone_id' => $milestoneId,
        ], 201);
    }

    public function uploadImage(Request $request)
    {
        $validated = $request->validate([
            'image' => ['required', 'image', 'max:4096'],
            'folder' => ['nullable', 'string', 'max:50'],
        ]);

        $folder = $validated['folder'] ?? 'badges';
        $path = $request->file('image')->store("public/uploads/{$folder}");

        $publicPath = str_replace('public/', 'storage/', $path);

        return response()->json([
            'message' => 'Image uploaded successfully.',
            'image_url' => asset($publicPath),
            'path' => $publicPath,
        ]);
    }

    private function conditionKeyForBadgeType(string $badgeType): string
    {
        return match ($badgeType) {
            'login_streak' => 'login_streak',
            'habit_completion' => 'completed_habits',
            'level_milestone' => 'level',
            'challenge_completion' => 'completed_challenges',
            default => 'completed_habits',
        };
    }

    private function rewardName(array $reward): ?string
    {
        return match ($reward['reward_type']) {
            'coins' => ($reward['amount'] ?? 0) . ' Coins',
            'gems' => ($reward['amount'] ?? 0) . ' Gems',
            'xp_booster' => ($reward['booster_multiplier'] ?? 2) . 'x XP Booster',
            'streak_restore' => ($reward['amount'] ?? 1) . ' Streak Restore',
            'coupon' => $reward['coupon_name'] ?? 'Coupon',
            default => null,
        };
    }

    private function rewardValue(array $reward): ?int
    {
        if (in_array($reward['reward_type'], ['coins', 'gems'], true)) {
            return (int) ($reward['amount'] ?? 0);
        }

        return null;
    }

    private function rewardQuantity(array $reward): int
    {
        if ($reward['reward_type'] === 'streak_restore') {
            return (int) ($reward['amount'] ?? 1);
        }

        return 1;
    }

    private function rewardDescription(array $reward): ?string
    {
        return match ($reward['reward_type']) {
            'coins' => 'Coin reward',
            'gems' => 'Gem reward',
            'xp_booster' => ($reward['booster_multiplier'] ?? 2) . 'x XP booster for ' . ($reward['booster_duration_days'] ?? 1) . ' day(s)',
            'streak_restore' => 'Streak restore reward',
            'coupon' => $reward['coupon_description'] ?? null,
            default => null,
        };
    }

    private function mapRewardTypeForMilestone(string $rewardType): string
    {
        return match ($rewardType) {
            'coupon' => 'coupon',
            'xp_booster' => 'xp_booster',
            'streak_restore' => 'streak_restore',
            default => $rewardType,
        };
    }

    private function uniqueSlug(string $table, string $name): string
    {
        $baseSlug = Str::slug($name);
        $slug = $baseSlug;
        $count = 1;

        while (DB::table($table)->where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$count}";
            $count++;
        }

        return $slug;
    }

    private function writeAuditLog(
        Request $request,
        string $action,
        ?string $targetType,
        ?int $targetId,
        string $description,
        array $metadata = []
    ): void {
        $actor = $request->user();

        if (! $actor || ! in_array($actor->role, ['super_admin', 'admin', 'moderator'], true)) {
            return;
        }

        DB::table('audit_logs')->insert([
            'actor_id' => $actor->id,
            'actor_role' => $actor->role,
            'action' => $action,
            'target_type' => $targetType,
            'target_id' => $targetId,
            'description' => $description,
            'metadata' => json_encode($metadata),
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 500),
            'created_at' => now(),
        ]);
    }
}