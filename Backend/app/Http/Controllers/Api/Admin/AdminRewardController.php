<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AdminRewardController extends Controller
{
    public function index()
    {
        $rewards = DB::table('level_rewards')
            ->leftJoin('level_definitions', 'level_rewards.level_definition_id', '=', 'level_definitions.id')
            ->select(
                'level_rewards.*',
                'level_definitions.level_number',
                'level_definitions.required_total_xp',
                'level_definitions.title as level_title'
            )
            ->orderBy('level_definitions.level_number')
            ->orderBy('level_rewards.reward_type')
            ->get()
            ->map(function ($reward) {
                return $this->formatReward($reward);
            });

        return response()->json($rewards);
    }

    public function store(Request $request)
    {
        $admin = $request->user();

        $validated = $request->validate([
            'level_definition_id' => ['nullable', 'integer', 'exists:level_definitions,id'],
            'level' => ['nullable', 'integer', 'min:1'],
            'reward_type' => ['required', 'in:coins,gems,coupon,xp_booster,streak_restore,profile_frame,badge'],
            'reward_name' => ['nullable', 'string', 'max:150'],
            'reward_value' => ['nullable', 'integer', 'min:0'],
            'description' => ['nullable', 'string', 'max:255'],
            'is_active' => ['nullable', 'boolean'],

            // Compatibility fields from older React code
            'coins_reward' => ['nullable', 'integer', 'min:0'],
            'gems_reward' => ['nullable', 'integer', 'min:0'],
        ]);

        $levelDefinitionId = $validated['level_definition_id'] ?? null;

        if (! $levelDefinitionId && ! empty($validated['level'])) {
            $levelDefinitionId = DB::table('level_definitions')
                ->where('level_number', $validated['level'])
                ->value('id');
        }

        if (! $levelDefinitionId) {
            throw ValidationException::withMessages([
                'level' => ['Valid level or level_definition_id is required.'],
            ]);
        }

        $rewardValue = $validated['reward_value'] ?? null;

        if ($validated['reward_type'] === 'coins' && isset($validated['coins_reward'])) {
            $rewardValue = $validated['coins_reward'];
        }

        if ($validated['reward_type'] === 'gems' && isset($validated['gems_reward'])) {
            $rewardValue = $validated['gems_reward'];
        }

        $rewardId = DB::table('level_rewards')->insertGetId([
            'level_definition_id' => $levelDefinitionId,
            'reward_type' => $validated['reward_type'],
            'reward_name' => $validated['reward_name'] ?? null,
            'reward_value' => $rewardValue,
            'description' => $validated['description'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
            'created_by' => $admin->id,
            'updated_by' => $admin->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $reward = $this->findReward($rewardId);

        return response()->json($this->formatReward($reward), 201);
    }

    public function update(Request $request, int $levelRewardId)
    {
        $admin = $request->user();

        $reward = DB::table('level_rewards')
            ->where('id', $levelRewardId)
            ->first();

        if (! $reward) {
            abort(404, 'Level reward not found.');
        }

        $validated = $request->validate([
            'level_definition_id' => ['nullable', 'integer', 'exists:level_definitions,id'],
            'level' => ['nullable', 'integer', 'min:1'],
            'reward_type' => ['sometimes', 'in:coins,gems,coupon,xp_booster,streak_restore,profile_frame,badge'],
            'reward_name' => ['nullable', 'string', 'max:150'],
            'reward_value' => ['nullable', 'integer', 'min:0'],
            'description' => ['nullable', 'string', 'max:255'],
            'is_active' => ['sometimes', 'boolean'],

            // Compatibility fields from older React code
            'coins_reward' => ['nullable', 'integer', 'min:0'],
            'gems_reward' => ['nullable', 'integer', 'min:0'],
        ]);

        $updateData = [
            'updated_by' => $admin->id,
            'updated_at' => now(),
        ];

        if (! empty($validated['level_definition_id'])) {
            $updateData['level_definition_id'] = $validated['level_definition_id'];
        }

        if (! empty($validated['level'])) {
            $levelDefinitionId = DB::table('level_definitions')
                ->where('level_number', $validated['level'])
                ->value('id');

            if (! $levelDefinitionId) {
                throw ValidationException::withMessages([
                    'level' => ['This level does not exist in level_definitions.'],
                ]);
            }

            $updateData['level_definition_id'] = $levelDefinitionId;
        }

        foreach ([
            'reward_type',
            'reward_name',
            'reward_value',
            'description',
            'is_active',
        ] as $field) {
            if (array_key_exists($field, $validated)) {
                $updateData[$field] = $validated[$field];
            }
        }

        if (($validated['reward_type'] ?? $reward->reward_type) === 'coins' && isset($validated['coins_reward'])) {
            $updateData['reward_value'] = $validated['coins_reward'];
        }

        if (($validated['reward_type'] ?? $reward->reward_type) === 'gems' && isset($validated['gems_reward'])) {
            $updateData['reward_value'] = $validated['gems_reward'];
        }

        DB::table('level_rewards')
            ->where('id', $levelRewardId)
            ->update($updateData);

        $updatedReward = $this->findReward($levelRewardId);

        return response()->json($this->formatReward($updatedReward));
    }

    private function findReward(int $rewardId): object
    {
        return DB::table('level_rewards')
            ->leftJoin('level_definitions', 'level_rewards.level_definition_id', '=', 'level_definitions.id')
            ->where('level_rewards.id', $rewardId)
            ->select(
                'level_rewards.*',
                'level_definitions.level_number',
                'level_definitions.required_total_xp',
                'level_definitions.title as level_title'
            )
            ->first();
    }

    private function formatReward(object $reward): array
    {
        $coinsReward = $reward->reward_type === 'coins' ? (int) ($reward->reward_value ?? 0) : 0;
        $gemsReward = $reward->reward_type === 'gems' ? (int) ($reward->reward_value ?? 0) : 0;

        return [
            'id' => $reward->id,
            'level_definition_id' => $reward->level_definition_id,
            'level' => $reward->level_number,
            'level_number' => $reward->level_number,
            'level_title' => $reward->level_title,
            'required_total_xp' => $reward->required_total_xp,
            'reward_type' => $reward->reward_type,
            'reward_name' => $reward->reward_name,
            'reward_value' => $reward->reward_value,
            'description' => $reward->description,
            'is_active' => (bool) $reward->is_active,
            'created_by' => $reward->created_by,
            'updated_by' => $reward->updated_by,
            'created_at' => $reward->created_at,
            'updated_at' => $reward->updated_at,

            // Compatibility fields for current React page
            'coins_reward' => $coinsReward,
            'gems_reward' => $gemsReward,
            'inventory_item_id' => null,
        ];
    }
}