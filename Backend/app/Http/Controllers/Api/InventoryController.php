<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class InventoryController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $profile = DB::table('user_profiles')
    ->where('user_id', $user->id)
    ->first();

$activeProfileFrameId = $profile && $profile->active_profile_frame_id
    ? (int) $profile->active_profile_frame_id
    : null;

        $items = DB::table('user_inventory')
            ->join('inventory_items', 'user_inventory.inventory_item_id', '=', 'inventory_items.id')
            ->where('user_inventory.user_id', $user->id)
            ->where('user_inventory.quantity', '>', 0)
            ->select(
                'user_inventory.id as user_inventory_id',
                'user_inventory.user_id',
                'user_inventory.inventory_item_id',
                'user_inventory.quantity',
                'user_inventory.expires_at',
                'inventory_items.name',
                'inventory_items.slug',
                'inventory_items.item_type',
                'inventory_items.effect_type',
                'inventory_items.effect_value',
                'inventory_items.duration_minutes',
                'inventory_items.image_url',
                'inventory_items.description',
                'inventory_items.is_active'
            )
            ->orderBy('inventory_items.item_type')
            ->orderBy('inventory_items.name')
            ->get()
            ->map(function ($item) use ($activeProfileFrameId) {
                return [
                    'is_equipped' => $item->item_type === 'profile_frame'
    && $activeProfileFrameId === (int) $item->inventory_item_id,
                    'user_inventory_id' => (int) $item->user_inventory_id,
                    'user_id' => (int) $item->user_id,
                    'inventory_item_id' => (int) $item->inventory_item_id,
                    'quantity' => (int) $item->quantity,
                    'expires_at' => $item->expires_at,
                    'name' => $item->name,
                    'slug' => $item->slug,
                    'item_type' => $item->item_type,
                    'effect_type' => $item->effect_type,
                    'effect_value' => $item->effect_value !== null ? (float) $item->effect_value : null,
                    'duration_minutes' => $item->duration_minutes !== null ? (int) $item->duration_minutes : null,
                    'image_url' => $item->image_url,
                    'description' => $item->description,
                    'is_active' => (bool) $item->is_active,
                ];
            });

        return response()->json($items);
    }

    public function streakRestoreOptions(Request $request)
    {
        $user = $request->user();

        $options = $this->getRestorableStreaks($user->id);

        return response()->json([
            'options' => $options,
            'has_options' => count($options) > 0,
            'message' => count($options) > 0
                ? 'Choose a streak to restore.'
                : 'No streak available to restore. Streak restore can only be used within 24 hours after losing a streak.',
        ]);
    }

    public function useItem(Request $request, int $inventoryItemId)
    {
        $user = $request->user();

        $validated = $request->validate([
            'restore_target_id' => ['nullable', 'integer'],
        ]);

        $result = DB::transaction(function () use ($user, $inventoryItemId, $validated) {
            $userInventory = DB::table('user_inventory')
                ->where('user_id', $user->id)
                ->where('inventory_item_id', $inventoryItemId)
                ->where('quantity', '>', 0)
                ->lockForUpdate()
                ->first();

            if (! $userInventory) {
                throw ValidationException::withMessages([
                    'inventory_item' => ['You do not own this item or quantity is zero.'],
                ]);
            }

            $item = DB::table('inventory_items')
                ->where('id', $inventoryItemId)
                ->where('is_active', 1)
                ->first();

            if (! $item) {
                abort(404, 'Inventory item not found or inactive.');
            }

            $applied = null;

            if ($item->item_type === 'xp_booster' || $item->effect_type === 'xp_multiplier') {
                $applied = $this->activateXpBooster($user->id, $item);
            } elseif ($item->item_type === 'streak_restore' || $item->effect_type === 'restore_streak') {
                $restoreTargetId = $validated['restore_target_id'] ?? null;
                $applied = $this->restoreStreak($user->id, $item, $restoreTargetId);
  } elseif ($item->item_type === 'profile_frame' || $item->effect_type === 'cosmetic') {
    throw ValidationException::withMessages([
        'profile_frame' => ['Use the equip profile frame action instead.'],
    ]);
} else {
                throw ValidationException::withMessages([
                    'inventory_item' => ['This item cannot be used directly.'],
                ]);
            }

            DB::table('user_inventory')
                ->where('id', $userInventory->id)
                ->update([
                    'quantity' => (int) $userInventory->quantity - 1,
                    'updated_at' => now(),
                ]);

            DB::table('inventory_usage_logs')->insert([
                'user_id' => $user->id,
                'inventory_item_id' => $inventoryItemId,
                'quantity_used' => 1,
                'used_for_type' => $applied['used_for_type'] ?? $item->item_type,
                'used_for_id' => $applied['used_for_id'] ?? null,
                'description' => $applied['description'] ?? 'Inventory item used.',
                'used_at' => now(),
            ]);

            $profile = DB::table('user_profiles')
                ->where('user_id', $user->id)
                ->first();

            return [
                'message' => $applied['description'] ?? 'Item used successfully.',
                'item' => [
                    'id' => (int) $item->id,
                    'name' => $item->name,
                    'item_type' => $item->item_type,
                    'effect_type' => $item->effect_type,
                ],
                'remaining_quantity' => (int) $userInventory->quantity - 1,
                'applied_effect' => $applied,
                'profile' => [
                    'total_xp' => (int) ($profile->total_xp ?? 0),
                    'current_level' => (int) ($profile->current_level ?? 1),
                    'coins' => (int) ($profile->coins ?? 0),
                    'gems' => (int) ($profile->gems ?? 0),
                    'active_profile_frame_id' => $profile->active_profile_frame_id ?? null,
                ],
            ];
        });

        return response()->json($result);
    }

    private function activateXpBooster(int $userId, object $item): array
    {
        $multiplier = $item->effect_value !== null ? (float) $item->effect_value : 2.0;
        $durationMinutes = $item->duration_minutes !== null ? (int) $item->duration_minutes : 1440;

        if (! in_array($multiplier, [1.5, 2.0, 3.0, 4.0, 5.0], true)) {
            throw ValidationException::withMessages([
                'xp_booster' => ['Invalid XP booster multiplier.'],
            ]);
        }

        if ($durationMinutes < 1440 || $durationMinutes > 10080) {
            throw ValidationException::withMessages([
                'xp_booster' => ['XP booster duration must be between 1 and 7 days.'],
            ]);
        }

        DB::table('user_active_xp_boosters')
            ->where('user_id', $userId)
            ->where('is_active', 1)
            ->where('expires_at', '<=', now())
            ->update([
                'is_active' => 0,
                'updated_at' => now(),
            ]);

        $activeBoosterCount = DB::table('user_active_xp_boosters')
            ->where('user_id', $userId)
            ->where('is_active', 1)
            ->where('starts_at', '<=', now())
            ->where('expires_at', '>', now())
            ->count();

        if ($activeBoosterCount >= 3) {
            throw ValidationException::withMessages([
                'xp_booster' => [
                    'You already have 3 active XP boosters. Please wait until one booster expires before using another.',
                ],
            ]);
        }

        $boosterId = DB::table('user_active_xp_boosters')->insertGetId([
            'user_id' => $userId,
            'inventory_item_id' => $item->id,
            'multiplier' => $multiplier,
            'starts_at' => now(),
            'expires_at' => now()->addMinutes($durationMinutes),
            'source_type' => 'inventory_item',
            'source_id' => $item->id,
            'is_active' => 1,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $activeBoosters = DB::table('user_active_xp_boosters')
            ->where('user_id', $userId)
            ->where('is_active', 1)
            ->where('starts_at', '<=', now())
            ->where('expires_at', '>', now())
            ->orderBy('expires_at')
            ->get();

        $totalMultiplier = (float) $activeBoosters->sum(function ($booster) {
            return (float) $booster->multiplier;
        });

        return [
            'type' => 'xp_booster',
            'used_for_type' => 'xp_booster',
            'used_for_id' => $boosterId,
            'multiplier' => $multiplier,
            'duration_minutes' => $durationMinutes,
            'expires_at' => now()->addMinutes($durationMinutes)->toDateTimeString(),
            'active_booster_count' => $activeBoosters->count(),
            'total_xp_multiplier' => $totalMultiplier,
            'description' => "Activated {$multiplier}x XP booster. Current total boost: {$totalMultiplier}x.",
        ];
    }

    private function restoreStreak(int $userId, object $item, ?int $restoreTargetId): array
    {
        $restoreAmount = $item->effect_value !== null ? (int) $item->effect_value : 1;

        $options = $this->getRestorableStreaks($userId);

        if (count($options) === 0) {
            throw ValidationException::withMessages([
                'streak_restore' => [
                    'No streak available to restore. Streak restore can only be used within 24 hours after losing a streak.',
                ],
            ]);
        }

        if (! $restoreTargetId) {
            throw ValidationException::withMessages([
                'restore_target_id' => ['Please choose which streak you want to restore.'],
            ]);
        }

        $allowedTargetIds = collect($options)
            ->pluck('streak_id')
            ->map(fn ($id) => (int) $id)
            ->toArray();

        if (! in_array($restoreTargetId, $allowedTargetIds, true)) {
            throw ValidationException::withMessages([
                'restore_target_id' => ['This streak is not available for restore anymore.'],
            ]);
        }

        $streak = DB::table('user_streaks')
            ->where('id', $restoreTargetId)
            ->where('user_id', $userId)
            ->where('streak_status', 'broken')
            ->where('previous_streak', '>', 0)
            ->whereNotNull('restore_expires_at')
            ->where('restore_expires_at', '>=', now())
            ->lockForUpdate()
            ->first();

        if (! $streak) {
            throw ValidationException::withMessages([
                'streak_restore' => [
                    'This streak can no longer be restored. Streak restore must be used within 24 hours after losing a streak.',
                ],
            ]);
        }

        $restoredStreak = max(
            (int) $streak->previous_streak,
            (int) $streak->current_streak + $restoreAmount
        );

        if ($restoredStreak <= 0) {
            $restoredStreak = $restoreAmount;
        }

        DB::table('user_streaks')
            ->where('id', $streak->id)
            ->update([
                'current_streak' => $restoredStreak,
                'longest_streak' => max((int) $streak->longest_streak, $restoredStreak),
                'last_completed_date' => now()->toDateString(),
                'broken_at' => null,
                'restore_expires_at' => null,
                'streak_status' => 'restored',
                'updated_at' => now(),
            ]);

        $streakLabel = $this->getStreakLabel($streak);

        return [
            'type' => 'streak_restore',
            'used_for_type' => $streak->streak_type === 'category'
                ? 'category_streak'
                : 'login_streak',
            'used_for_id' => (int) $streak->id,
            'category_id' => $streak->category_id !== null ? (int) $streak->category_id : null,
            'restored_streak' => $restoredStreak,
            'description' => "Restored {$streakLabel} to {$restoredStreak}.",
        ];
    }

    private function getRestorableStreaks(int $userId): array
    {
        $allowedCategorySlugs = ['health', 'education', 'educational', 'creative'];

        $categoryIds = DB::table('habit_categories')
            ->whereIn('slug', $allowedCategorySlugs)
            ->pluck('id')
            ->map(fn ($id) => (int) $id)
            ->toArray();

        return DB::table('user_streaks')
            ->leftJoin('habit_categories', 'user_streaks.category_id', '=', 'habit_categories.id')
            ->where('user_streaks.user_id', $userId)
            ->where('user_streaks.streak_status', 'broken')
            ->where('user_streaks.previous_streak', '>', 0)
            ->whereNotNull('user_streaks.restore_expires_at')
            ->where('user_streaks.restore_expires_at', '>=', now())
            ->where(function ($query) use ($categoryIds) {
                $query->where('user_streaks.streak_type', 'global')
                    ->orWhere(function ($categoryQuery) use ($categoryIds) {
                        $categoryQuery
                            ->where('user_streaks.streak_type', 'category')
                            ->whereIn('user_streaks.category_id', $categoryIds);
                    });
            })
            ->select(
                'user_streaks.id',
                'user_streaks.streak_type',
                'user_streaks.category_id',
                'user_streaks.current_streak',
                'user_streaks.longest_streak',
                'user_streaks.previous_streak',
                'user_streaks.broken_at',
                'user_streaks.restore_expires_at',
                'habit_categories.name as category_name',
                'habit_categories.slug as category_slug'
            )
            ->orderByDesc('user_streaks.broken_at')
            ->get()
            ->map(function ($streak) {
                $label = 'Login streak';

                if ($streak->streak_type === 'category') {
                    $categoryName = $streak->category_name ?: 'Category';
                    $label = "{$categoryName} streak";
                }

                return [
                    'streak_id' => (int) $streak->id,
                    'label' => $label,
                    'streak_type' => $streak->streak_type === 'category'
                        ? 'category_streak'
                        : 'login_streak',
                    'category_id' => $streak->category_id !== null ? (int) $streak->category_id : null,
                    'category_name' => $streak->category_name,
                    'category_slug' => $streak->category_slug,
                    'previous_streak' => (int) $streak->previous_streak,
                    'current_streak' => (int) $streak->current_streak,
                    'longest_streak' => (int) $streak->longest_streak,
                    'broken_at' => $streak->broken_at,
                    'restore_expires_at' => $streak->restore_expires_at,
                ];
            })
            ->values()
            ->toArray();
    }

    private function getStreakLabel(object $streak): string
    {
        if ($streak->streak_type === 'category' && $streak->category_id) {
            $categoryName = DB::table('habit_categories')
                ->where('id', $streak->category_id)
                ->value('name');

            return ($categoryName ?: 'Category') . ' streak';
        }

        return 'Login streak';
    }

    private function activateProfileFrame(int $userId, object $item): array
    {
        DB::table('user_profiles')
            ->where('user_id', $userId)
            ->update([
                'active_profile_frame_id' => $item->id,
                'updated_at' => now(),
            ]);

        return [
            'type' => 'profile_frame',
            'used_for_type' => 'profile_frame',
            'used_for_id' => (int) $item->id,
            'description' => 'Profile frame activated.',
        ];
    }
    public function equipProfileFrame(Request $request, int $inventoryItemId)
{
    $user = $request->user();

    $result = DB::transaction(function () use ($user, $inventoryItemId) {
        $userInventory = DB::table('user_inventory')
            ->where('user_id', $user->id)
            ->where('inventory_item_id', $inventoryItemId)
            ->where('quantity', '>', 0)
            ->lockForUpdate()
            ->first();

        if (! $userInventory) {
            throw ValidationException::withMessages([
                'profile_frame' => ['You do not own this profile frame.'],
            ]);
        }

        $item = DB::table('inventory_items')
            ->where('id', $inventoryItemId)
            ->where('item_type', 'profile_frame')
            ->where('effect_type', 'cosmetic')
            ->where('is_active', 1)
            ->first();

        if (! $item) {
            throw ValidationException::withMessages([
                'profile_frame' => ['Profile frame not found or inactive.'],
            ]);
        }

        DB::table('user_profiles')
            ->where('user_id', $user->id)
            ->update([
                'active_profile_frame_id' => $item->id,
                'updated_at' => now(),
            ]);

        DB::table('inventory_usage_logs')->insert([
            'user_id' => $user->id,
            'inventory_item_id' => $inventoryItemId,
            'quantity_used' => 0,
            'used_for_type' => 'profile_frame_equip',
            'used_for_id' => $item->id,
            'description' => "Equipped profile frame: {$item->name}.",
            'used_at' => now(),
        ]);

        return [
            'message' => "Profile frame equipped: {$item->name}.",
            'profile_frame' => [
                'id' => (int) $item->id,
                'name' => $item->name,
                'slug' => $item->slug,
                'image_url' => $item->image_url,
                'description' => $item->description,
            ],
        ];
    });

    return response()->json($result);
}
public function unequipProfileFrame(Request $request)
{
    $user = $request->user();

    DB::table('user_profiles')
        ->where('user_id', $user->id)
        ->update([
            'active_profile_frame_id' => null,
            'updated_at' => now(),
        ]);

    return response()->json([
        'message' => 'Profile frame unequipped successfully.',
    ]);
}
}