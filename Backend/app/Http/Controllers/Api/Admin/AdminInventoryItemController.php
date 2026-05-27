<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AdminInventoryItemController extends Controller
{
    public function store(Request $request)
    {
        $admin = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'slug' => ['nullable', 'string', 'max:150', 'unique:inventory_items,slug'],
            'item_type' => ['required', 'in:xp_booster,streak_restore,profile_frame,coupon,special_offer'],
            'effect_type' => ['nullable', 'in:xp_multiplier,restore_streak,cosmetic,discount,none'],
            'effect_value' => ['nullable', 'numeric', 'min:0'],
            'duration_minutes' => ['nullable', 'integer', 'min:1'],
            'image_url' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $slug = $validated['slug'] ?? Str::slug($validated['name']);

        $baseSlug = $slug;
        $counter = 1;

        while (DB::table('inventory_items')->where('slug', $slug)->exists()) {
            $slug = $baseSlug . '-' . $counter;
            $counter++;
        }

        $itemId = DB::table('inventory_items')->insertGetId([
            'name' => $validated['name'],
            'slug' => $slug,
            'item_type' => $validated['item_type'],
            'effect_type' => $validated['effect_type'] ?? $this->defaultEffectType($validated['item_type']),
            'effect_value' => $validated['effect_value'] ?? null,
            'duration_minutes' => $validated['duration_minutes'] ?? null,
            'image_url' => $validated['image_url'] ?? null,
            'description' => $validated['description'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
            'created_by' => $admin->id,
            'updated_by' => $admin->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $item = DB::table('inventory_items')->where('id', $itemId)->first();

        return response()->json($this->formatInventoryItem($item), 201);
    }

    public function update(Request $request, int $inventoryItemId)
    {
        $admin = $request->user();

        $item = DB::table('inventory_items')
            ->where('id', $inventoryItemId)
            ->first();

        if (! $item) {
            abort(404, 'Inventory item not found.');
        }

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:150'],
            'slug' => ['nullable', 'string', 'max:150'],
            'item_type' => ['sometimes', 'in:xp_booster,streak_restore,profile_frame,coupon,special_offer'],
            'effect_type' => ['nullable', 'in:xp_multiplier,restore_streak,cosmetic,discount,none'],
            'effect_value' => ['nullable', 'numeric', 'min:0'],
            'duration_minutes' => ['nullable', 'integer', 'min:1'],
            'image_url' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $updateData = [
            'updated_by' => $admin->id,
            'updated_at' => now(),
        ];

        foreach ([
            'name',
            'item_type',
            'effect_type',
            'effect_value',
            'duration_minutes',
            'image_url',
            'description',
            'is_active',
        ] as $field) {
            if (array_key_exists($field, $validated)) {
                $updateData[$field] = $validated[$field];
            }
        }

        if (array_key_exists('slug', $validated) && $validated['slug']) {
            $slugExists = DB::table('inventory_items')
                ->where('slug', $validated['slug'])
                ->where('id', '!=', $inventoryItemId)
                ->exists();

            if ($slugExists) {
                return response()->json([
                    'message' => 'Slug already exists.',
                    'errors' => [
                        'slug' => ['Slug already exists.'],
                    ],
                ], 422);
            }

            $updateData['slug'] = $validated['slug'];
        }

        DB::table('inventory_items')
            ->where('id', $inventoryItemId)
            ->update($updateData);

        $updatedItem = DB::table('inventory_items')
            ->where('id', $inventoryItemId)
            ->first();

        return response()->json($this->formatInventoryItem($updatedItem));
    }

    private function defaultEffectType(string $itemType): string
    {
        return match ($itemType) {
            'xp_booster' => 'xp_multiplier',
            'streak_restore' => 'restore_streak',
            'profile_frame' => 'cosmetic',
            'coupon' => 'discount',
            default => 'none',
        };
    }

    private function formatInventoryItem(object $item): array
    {
        return [
            'id' => $item->id,
            'name' => $item->name,
            'slug' => $item->slug,
            'item_type' => $item->item_type,
            'effect_type' => $item->effect_type,
            'effect_value' => $item->effect_value,
            'duration_minutes' => $item->duration_minutes,
            'image_url' => $item->image_url,
            'description' => $item->description,
            'is_active' => (bool) $item->is_active,
            'created_by' => $item->created_by,
            'updated_by' => $item->updated_by,
            'created_at' => $item->created_at,
            'updated_at' => $item->updated_at,

            // Compatibility fields for older React code
            'price_coins' => 0,
            'price_gems' => 0,
        ];
    }
}