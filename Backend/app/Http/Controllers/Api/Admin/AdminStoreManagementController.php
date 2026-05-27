<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AdminStoreManagementController extends Controller
{
    public function index()
{
    $soldItemIds = DB::table('store_purchase_history')
        ->where('purchasable_type', 'inventory_item')
        ->pluck('purchasable_id')
        ->map(fn ($id) => (int) $id)
        ->toArray();

    $soldBundleIds = DB::table('store_purchase_history')
        ->where('purchasable_type', 'store_bundle')
        ->pluck('purchasable_id')
        ->map(fn ($id) => (int) $id)
        ->toArray();

    $items = DB::table('inventory_items')
        ->orderByDesc('created_at')
        ->get()
        ->map(function ($item) use ($soldItemIds) {
            $isSold = in_array((int) $item->id, $soldItemIds, true);

            return [
                'id' => (int) $item->id,
                'name' => $item->name,
                'slug' => $item->slug,
                'item_type' => $item->item_type,
                'effect_type' => $item->effect_type,
                'effect_value' => $item->effect_value,
                'duration_minutes' => $item->duration_minutes !== null ? (int) $item->duration_minutes : null,
                'image_url' => $item->image_url,
                'description' => $item->description,
                'is_active' => (bool) $item->is_active,
                'is_purchasable' => (bool) $item->is_purchasable,
                'coin_price' => (int) $item->coin_price,
                'gem_price' => (int) $item->gem_price,
                'stock_quantity' => $item->stock_quantity !== null ? (int) $item->stock_quantity : null,
                'max_purchase_per_user' => $item->max_purchase_per_user !== null ? (int) $item->max_purchase_per_user : null,
                'created_by' => $item->created_by ? (int) $item->created_by : null,
                'updated_by' => $item->updated_by ? (int) $item->updated_by : null,
                'created_at' => $item->created_at,
                'updated_at' => $item->updated_at,

                'is_sold' => $isSold,
                'can_delete' => ! $isSold,
                'store_status' => $isSold
                    ? 'sold'
                    : ((bool) $item->is_active && (bool) $item->is_purchasable
                        ? 'selling'
                        : 'not_selling'),
            ];
        });

    $bundles = DB::table('store_bundles')
        ->orderByDesc('created_at')
        ->get()
        ->map(function ($bundle) use ($soldBundleIds) {
            $isSold = in_array((int) $bundle->id, $soldBundleIds, true);

            $bundleItems = DB::table('store_bundle_items')
                ->join('inventory_items', 'store_bundle_items.inventory_item_id', '=', 'inventory_items.id')
                ->where('store_bundle_items.store_bundle_id', $bundle->id)
                ->select(
                    'store_bundle_items.inventory_item_id',
                    'inventory_items.name',
                    'inventory_items.item_type',
                    'inventory_items.effect_type',
                    'inventory_items.effect_value',
                    'inventory_items.image_url',
                    'store_bundle_items.quantity'
                )
                ->get();

            return [
                'id' => (int) $bundle->id,
                'name' => $bundle->name,
                'slug' => $bundle->slug,
                'description' => $bundle->description,
                'image_url' => $bundle->image_url,
                'coin_price' => (int) $bundle->coin_price,
                'gem_price' => (int) $bundle->gem_price,
                'is_active' => (bool) $bundle->is_active,
                'created_by' => $bundle->created_by ? (int) $bundle->created_by : null,
                'updated_by' => $bundle->updated_by ? (int) $bundle->updated_by : null,
                'created_at' => $bundle->created_at,
                'updated_at' => $bundle->updated_at,
                'items' => $bundleItems,

                'is_sold' => $isSold,
                'can_delete' => ! $isSold,
                'store_status' => $isSold
                    ? 'sold'
                    : ((bool) $bundle->is_active ? 'selling' : 'not_selling'),
            ];
        });

    $currencyTrades = DB::table('store_currency_trades')
        ->orderByDesc('created_at')
        ->get();

    $soldHistory = DB::table('store_purchase_history')
        ->join('users', 'store_purchase_history.user_id', '=', 'users.id')
        ->select(
            'store_purchase_history.id',
            'store_purchase_history.user_id',
            'users.name as buyer_name',
            'users.email as buyer_email',
            'store_purchase_history.purchasable_type',
            'store_purchase_history.purchasable_id',
            'store_purchase_history.item_name',
            'store_purchase_history.item_type',
            'store_purchase_history.coin_price',
            'store_purchase_history.gem_price',
            'store_purchase_history.quantity',
            'store_purchase_history.purchased_at'
        )
        ->orderByDesc('store_purchase_history.purchased_at')
        ->get()
        ->map(function ($history) {
            return [
                'id' => (int) $history->id,
                'user_id' => (int) $history->user_id,
                'buyer_name' => $history->buyer_name,
                'buyer_email' => $history->buyer_email,
                'purchasable_type' => $history->purchasable_type,
                'purchasable_id' => (int) $history->purchasable_id,
                'item_name' => $history->item_name,
                'item_type' => $history->item_type,
                'coin_price' => (int) $history->coin_price,
                'gem_price' => (int) $history->gem_price,
                'quantity' => (int) $history->quantity,
                'purchased_at' => $history->purchased_at,
            ];
        });

    return response()->json([
        'items' => $items,
        'bundles' => $bundles,
        'currency_trades' => $currencyTrades,
        'sold_history' => $soldHistory,

        'not_selling_items' => $items->where('store_status', 'not_selling')->values(),
        'selling_items' => $items->where('store_status', 'selling')->values(),
        'sold_items' => $items->where('store_status', 'sold')->values(),

        'not_selling_bundles' => $bundles->where('store_status', 'not_selling')->values(),
        'selling_bundles' => $bundles->where('store_status', 'selling')->values(),
        'sold_bundles' => $bundles->where('store_status', 'sold')->values(),
    ]);
}

    public function createProfileFrame(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'image_url' => ['required', 'string', 'max:500'],
            'description' => ['nullable', 'string'],
        ]);

        $slug = $this->uniqueSlug('inventory_items', $validated['name']);

        $itemId = DB::table('inventory_items')->insertGetId([
            'name' => $validated['name'],
            'slug' => $slug,
            'item_type' => 'profile_frame',
            'effect_type' => 'cosmetic',
            'effect_value' => null,
            'duration_minutes' => null,
            'image_url' => $validated['image_url'],
            'description' => $validated['description'] ?? null,
            'is_active' => 1,
            'is_purchasable' => 0,
            'coin_price' => 0,
            'gem_price' => 0,
            'stock_quantity' => null,
            'max_purchase_per_user' => null,
            'created_by' => $request->user()->id,
            'updated_by' => $request->user()->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->writeAuditLog(
            $request,
            'create_profile_frame',
            'inventory_item',
            $itemId,
            "Created profile frame {$validated['name']}.",
            $validated
        );

        return response()->json([
            'message' => 'Profile frame created successfully.',
            'item_id' => $itemId,
        ], 201);
    }

    public function sellItem(Request $request, int $itemId)
    {
        $validated = $request->validate([
            'coin_price' => ['required', 'integer', 'min:0'],
            'gem_price' => ['required', 'integer', 'min:0'],
            'is_purchasable' => ['required', 'boolean'],
            'is_active' => ['required', 'boolean'],
        ]);

        $item = DB::table('inventory_items')->where('id', $itemId)->first();

        if (! $item) {
            abort(404, 'Store item not found.');
        }

        if ((int) $validated['coin_price'] === 0 && (int) $validated['gem_price'] === 0 && $validated['is_purchasable']) {
            throw ValidationException::withMessages([
                'price' => ['A sellable item must have coin price or gem price.'],
            ]);
        }

        DB::table('inventory_items')
            ->where('id', $itemId)
            ->update([
                'coin_price' => $validated['coin_price'],
                'gem_price' => $validated['gem_price'],
                'is_purchasable' => $validated['is_purchasable'],
                'is_active' => $validated['is_active'],
                'updated_by' => $request->user()->id,
                'updated_at' => now(),
            ]);

        $this->writeAuditLog(
            $request,
            'set_store_item_price',
            'inventory_item',
            $itemId,
            "Set selling price for item {$item->name}.",
            $validated
        );

        return response()->json([
            'message' => 'Item selling settings updated successfully.',
            'item_id' => $itemId,
        ]);
    }

    public function createBundle(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
            'image_url' => ['nullable', 'string', 'max:500'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.inventory_item_id' => ['required', 'integer', 'exists:inventory_items,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
        ]);

        $bundleId = DB::transaction(function () use ($request, $validated) {
            $bundleId = DB::table('store_bundles')->insertGetId([
                'name' => $validated['name'],
                'slug' => $this->uniqueSlug('store_bundles', $validated['name']),
                'description' => $validated['description'] ?? null,
                'image_url' => $validated['image_url'] ?? null,

                // Created only. Not sold until admin clicks Sell / Set Price.
                'coin_price' => 0,
                'gem_price' => 0,
                'is_active' => 0,

                'created_by' => $request->user()->id,
                'updated_by' => $request->user()->id,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            foreach ($validated['items'] as $item) {
                DB::table('store_bundle_items')->insert([
                    'store_bundle_id' => $bundleId,
                    'inventory_item_id' => $item['inventory_item_id'],
                    'quantity' => $item['quantity'],
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            return $bundleId;
        });

        $this->writeAuditLog(
            $request,
            'create_store_bundle',
            'store_bundle',
            $bundleId,
            "Created store bundle {$validated['name']}.",
            $validated
        );

        return response()->json([
            'message' => 'Store bundle created successfully.',
            'bundle_id' => $bundleId,
        ], 201);
    }

    public function sellBundle(Request $request, int $bundleId)
    {
        $validated = $request->validate([
            'coin_price' => ['required', 'integer', 'min:0'],
            'gem_price' => ['required', 'integer', 'min:0'],
            'is_active' => ['required', 'boolean'],
        ]);

        $bundle = DB::table('store_bundles')->where('id', $bundleId)->first();

        if (! $bundle) {
            abort(404, 'Store bundle not found.');
        }

        if ((int) $validated['coin_price'] === 0 && (int) $validated['gem_price'] === 0 && $validated['is_active']) {
            throw ValidationException::withMessages([
                'price' => ['A sellable bundle must have coin price or gem price.'],
            ]);
        }

        DB::table('store_bundles')
            ->where('id', $bundleId)
            ->update([
                'coin_price' => $validated['coin_price'],
                'gem_price' => $validated['gem_price'],
                'is_active' => $validated['is_active'],
                'updated_by' => $request->user()->id,
                'updated_at' => now(),
            ]);

        $this->writeAuditLog(
            $request,
            'set_store_bundle_price',
            'store_bundle',
            $bundleId,
            "Set selling price for bundle {$bundle->name}.",
            $validated
        );

        return response()->json([
            'message' => 'Bundle selling settings updated successfully.',
            'bundle_id' => $bundleId,
        ]);
    }

    public function createCurrencyTrade(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
            'from_currency' => ['required', Rule::in(['coins', 'gems'])],
            'from_amount' => ['required', 'integer', 'min:1'],
            'to_currency' => ['required', Rule::in(['coins', 'gems'])],
            'to_amount' => ['required', 'integer', 'min:1'],
            'is_active' => ['required', 'boolean'],
        ]);

        if ($validated['from_currency'] === $validated['to_currency']) {
            throw ValidationException::withMessages([
                'currency' => ['From currency and to currency must be different.'],
            ]);
        }

        $tradeId = DB::table('store_currency_trades')->insertGetId([
            'name' => $validated['name'],
            'slug' => $this->uniqueSlug('store_currency_trades', $validated['name']),
            'description' => $validated['description'] ?? null,
            'from_currency' => $validated['from_currency'],
            'from_amount' => $validated['from_amount'],
            'to_currency' => $validated['to_currency'],
            'to_amount' => $validated['to_amount'],
            'is_active' => $validated['is_active'],
            'created_by' => $request->user()->id,
            'updated_by' => $request->user()->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->writeAuditLog(
            $request,
            'create_currency_trade',
            'store_currency_trade',
            $tradeId,
            "Created currency trade {$validated['name']}.",
            $validated
        );

        return response()->json([
            'message' => 'Currency trade created successfully.',
            'trade_id' => $tradeId,
        ], 201);
    }
    public function deleteItem(Request $request, int $itemId)
{
    $item = DB::table('inventory_items')->where('id', $itemId)->first();

    if (! $item) {
        abort(404, 'Store item not found.');
    }

    $isSold = DB::table('store_purchase_history')
        ->where('purchasable_type', 'inventory_item')
        ->where('purchasable_id', $itemId)
        ->exists();

    if ($isSold) {
        throw ValidationException::withMessages([
            'item' => ['Sold items cannot be deleted. They are kept in sold history.'],
        ]);
    }

    $isUsedInBundle = DB::table('store_bundle_items')
        ->where('inventory_item_id', $itemId)
        ->exists();

    if ($isUsedInBundle) {
        throw ValidationException::withMessages([
            'item' => ['This item is used in a bundle. Delete the bundle first.'],
        ]);
    }

    DB::table('inventory_items')
        ->where('id', $itemId)
        ->delete();

    $this->writeAuditLog(
        $request,
        'delete_store_item',
        'inventory_item',
        $itemId,
        "Deleted unsold store item {$item->name}.",
        [
            'item_name' => $item->name,
            'item_type' => $item->item_type,
        ]
    );

    return response()->json([
        'message' => 'Unsold store item deleted successfully.',
        'item_id' => $itemId,
    ]);
}

public function deleteBundle(Request $request, int $bundleId)
{
    $bundle = DB::table('store_bundles')->where('id', $bundleId)->first();

    if (! $bundle) {
        abort(404, 'Store bundle not found.');
    }

    $isSold = DB::table('store_purchase_history')
        ->where('purchasable_type', 'store_bundle')
        ->where('purchasable_id', $bundleId)
        ->exists();

    if ($isSold) {
        throw ValidationException::withMessages([
            'bundle' => ['Sold bundles cannot be deleted. They are kept in sold history.'],
        ]);
    }

    DB::transaction(function () use ($bundleId) {
        DB::table('store_bundle_items')
            ->where('store_bundle_id', $bundleId)
            ->delete();

        DB::table('store_bundles')
            ->where('id', $bundleId)
            ->delete();
    });

    $this->writeAuditLog(
        $request,
        'delete_store_bundle',
        'store_bundle',
        $bundleId,
        "Deleted unsold store bundle {$bundle->name}.",
        [
            'bundle_name' => $bundle->name,
        ]
    );

    return response()->json([
        'message' => 'Unsold store bundle deleted successfully.',
        'bundle_id' => $bundleId,
    ]);
}


    public function uploadImage(Request $request)
    {
        $validated = $request->validate([
            'image' => ['required', 'image', 'max:4096'],
            'folder' => ['nullable', 'string', 'max:50'],
        ]);

        $folder = $validated['folder'] ?? 'store';
        $path = $request->file('image')->store("public/uploads/{$folder}");

        $publicPath = str_replace('public/', 'storage/', $path);

        return response()->json([
            'message' => 'Image uploaded successfully.',
            'image_url' => asset($publicPath),
            'path' => $publicPath,
        ]);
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