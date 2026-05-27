<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class StoreController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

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
            ->where('is_active', 1)
            ->where('is_purchasable', 1)
            ->when(! empty($soldItemIds), function ($query) use ($soldItemIds) {
                $query->whereNotIn('id', $soldItemIds);
            })
            ->orderBy('item_type')
            ->orderBy('name')
            ->get()
            ->map(function ($item) {
                return [
                    'id' => (int) $item->id,
                    'name' => $item->name,
                    'slug' => $item->slug,
                    'item_type' => $item->item_type,
                    'effect_type' => $item->effect_type,
                    'effect_value' => $item->effect_value !== null ? (float) $item->effect_value : null,
                    'duration_minutes' => $item->duration_minutes !== null ? (int) $item->duration_minutes : null,
                    'image_url' => $item->image_url,
                    'description' => $item->description,
                    'coin_price' => (int) $item->coin_price,
                    'gem_price' => (int) $item->gem_price,
                    'stock_quantity' => $item->stock_quantity !== null ? (int) $item->stock_quantity : null,
                    'max_purchase_per_user' => $item->max_purchase_per_user !== null ? (int) $item->max_purchase_per_user : null,
                ];
            });

        $bundles = DB::table('store_bundles')
            ->where('is_active', 1)
            ->when(! empty($soldBundleIds), function ($query) use ($soldBundleIds) {
                $query->whereNotIn('id', $soldBundleIds);
            })
            ->orderBy('name')
            ->get()
            ->map(function ($bundle) {
                $bundleItems = DB::table('store_bundle_items')
                    ->join('inventory_items', 'store_bundle_items.inventory_item_id', '=', 'inventory_items.id')
                    ->where('store_bundle_items.store_bundle_id', $bundle->id)
                    ->select(
                        'store_bundle_items.inventory_item_id',
                        'store_bundle_items.quantity',
                        'inventory_items.name',
                        'inventory_items.item_type',
                        'inventory_items.effect_type',
                        'inventory_items.effect_value',
                        'inventory_items.duration_minutes'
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
                    'items' => $bundleItems->map(function ($item) {
                        return [
                            'inventory_item_id' => (int) $item->inventory_item_id,
                            'quantity' => (int) $item->quantity,
                            'name' => $item->name,
                            'item_type' => $item->item_type,
                            'effect_type' => $item->effect_type,
                            'effect_value' => $item->effect_value !== null ? (float) $item->effect_value : null,
                            'duration_minutes' => $item->duration_minutes !== null ? (int) $item->duration_minutes : null,
                        ];
                    })->values(),
                ];
            });

        $currencyTrades = DB::table('store_currency_trades')
            ->where('is_active', 1)
            ->orderBy('from_currency')
            ->orderBy('from_amount')
            ->get()
            ->map(function ($trade) {
                return [
                    'id' => (int) $trade->id,
                    'name' => $trade->name,
                    'slug' => $trade->slug,
                    'description' => $trade->description,
                    'from_currency' => $trade->from_currency,
                    'from_amount' => (int) $trade->from_amount,
                    'to_currency' => $trade->to_currency,
                    'to_amount' => (int) $trade->to_amount,
                ];
            });

        return response()->json([
            'items' => $items,
            'bundles' => $bundles,
            'currency_trades' => $currencyTrades,
        ]);
    }

    public function buyItem(Request $request, int $itemId)
    {
        $user = $request->user();

        $result = DB::transaction(function () use ($user, $itemId) {
            $item = DB::table('inventory_items')
                ->where('id', $itemId)
                ->where('is_active', 1)
                ->where('is_purchasable', 1)
                ->lockForUpdate()
                ->first();

            if (! $item) {
                abort(404, 'Store item not found or not purchasable.');
            }

            $alreadySold = DB::table('store_purchase_history')
                ->where('purchasable_type', 'inventory_item')
                ->where('purchasable_id', $item->id)
                ->lockForUpdate()
                ->exists();

            if ($alreadySold) {
                throw ValidationException::withMessages([
                    'item' => ['This item has already been sold.'],
                ]);
            }

            $profile = DB::table('user_profiles')
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->first();

            if (! $profile) {
                throw ValidationException::withMessages([
                    'profile' => ['User profile not found.'],
                ]);
            }

            if ((int) $profile->coins < (int) $item->coin_price) {
                throw ValidationException::withMessages([
                    'coins' => ['Not enough coins.'],
                ]);
            }

            if ((int) $profile->gems < (int) $item->gem_price) {
                throw ValidationException::withMessages([
                    'gems' => ['Not enough gems.'],
                ]);
            }

            if ($item->stock_quantity !== null && (int) $item->stock_quantity < 1) {
                throw ValidationException::withMessages([
                    'stock' => ['This item is out of stock.'],
                ]);
            }

            if ($item->max_purchase_per_user !== null) {
                $alreadyOwned = DB::table('user_inventory')
                    ->where('user_id', $user->id)
                    ->where('inventory_item_id', $item->id)
                    ->sum('quantity');

                if ($alreadyOwned >= (int) $item->max_purchase_per_user) {
                    throw ValidationException::withMessages([
                        'limit' => ['You reached the purchase limit for this item.'],
                    ]);
                }
            }

            DB::table('user_profiles')
                ->where('user_id', $user->id)
                ->update([
                    'coins' => (int) $profile->coins - (int) $item->coin_price,
                    'gems' => (int) $profile->gems - (int) $item->gem_price,
                    'updated_at' => now(),
                ]);

            if ((int) $item->coin_price > 0) {
                $this->recordWalletSpend(
                    $user->id,
                    'coins',
                    (int) $item->coin_price,
                    'store_item',
                    $item->id,
                    'Bought store item: ' . $item->name
                );
            }

            if ((int) $item->gem_price > 0) {
                $this->recordWalletSpend(
                    $user->id,
                    'gems',
                    (int) $item->gem_price,
                    'store_item',
                    $item->id,
                    'Bought store item: ' . $item->name
                );
            }

            $this->addInventoryItem($user->id, (int) $item->id, 1);

            $this->recordPurchaseHistory(
                userId: $user->id,
                purchasableType: 'inventory_item',
                purchasableId: (int) $item->id,
                itemName: $item->name,
                itemType: $item->item_type,
                coinPrice: (int) $item->coin_price,
                gemPrice: (int) $item->gem_price,
                quantity: 1
            );

            if ($item->stock_quantity !== null) {
                DB::table('inventory_items')
                    ->where('id', $item->id)
                    ->decrement('stock_quantity', 1);
            }

            $updatedProfile = DB::table('user_profiles')
                ->where('user_id', $user->id)
                ->first();

            return [
                'message' => 'Item purchased successfully.',
                'item' => [
                    'id' => (int) $item->id,
                    'name' => $item->name,
                    'item_type' => $item->item_type,
                ],
                'profile' => [
                    'coins' => (int) $updatedProfile->coins,
                    'gems' => (int) $updatedProfile->gems,
                ],
            ];
        });

        return response()->json($result);
    }

    public function buyBundle(Request $request, int $bundleId)
    {
        $user = $request->user();

        $result = DB::transaction(function () use ($user, $bundleId) {
            $bundle = DB::table('store_bundles')
                ->where('id', $bundleId)
                ->where('is_active', 1)
                ->lockForUpdate()
                ->first();

            if (! $bundle) {
                abort(404, 'Bundle not found.');
            }

            $alreadySold = DB::table('store_purchase_history')
                ->where('purchasable_type', 'store_bundle')
                ->where('purchasable_id', $bundle->id)
                ->lockForUpdate()
                ->exists();

            if ($alreadySold) {
                throw ValidationException::withMessages([
                    'bundle' => ['This bundle has already been sold.'],
                ]);
            }

            $bundleItems = DB::table('store_bundle_items')
                ->where('store_bundle_id', $bundleId)
                ->get();

            if ($bundleItems->isEmpty()) {
                throw ValidationException::withMessages([
                    'bundle' => ['This bundle has no items.'],
                ]);
            }

            $profile = DB::table('user_profiles')
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->first();

            if (! $profile) {
                throw ValidationException::withMessages([
                    'profile' => ['User profile not found.'],
                ]);
            }

            if ((int) $profile->coins < (int) $bundle->coin_price) {
                throw ValidationException::withMessages([
                    'coins' => ['Not enough coins.'],
                ]);
            }

            if ((int) $profile->gems < (int) $bundle->gem_price) {
                throw ValidationException::withMessages([
                    'gems' => ['Not enough gems.'],
                ]);
            }

            DB::table('user_profiles')
                ->where('user_id', $user->id)
                ->update([
                    'coins' => (int) $profile->coins - (int) $bundle->coin_price,
                    'gems' => (int) $profile->gems - (int) $bundle->gem_price,
                    'updated_at' => now(),
                ]);

            if ((int) $bundle->coin_price > 0) {
                $this->recordWalletSpend(
                    $user->id,
                    'coins',
                    (int) $bundle->coin_price,
                    'store_bundle',
                    $bundle->id,
                    'Bought bundle: ' . $bundle->name
                );
            }

            if ((int) $bundle->gem_price > 0) {
                $this->recordWalletSpend(
                    $user->id,
                    'gems',
                    (int) $bundle->gem_price,
                    'store_bundle',
                    $bundle->id,
                    'Bought bundle: ' . $bundle->name
                );
            }

            foreach ($bundleItems as $bundleItem) {
                $this->addInventoryItem(
                    $user->id,
                    (int) $bundleItem->inventory_item_id,
                    (int) $bundleItem->quantity
                );
            }

            $this->recordPurchaseHistory(
                userId: $user->id,
                purchasableType: 'store_bundle',
                purchasableId: (int) $bundle->id,
                itemName: $bundle->name,
                itemType: 'bundle',
                coinPrice: (int) $bundle->coin_price,
                gemPrice: (int) $bundle->gem_price,
                quantity: 1
            );

            $updatedProfile = DB::table('user_profiles')
                ->where('user_id', $user->id)
                ->first();

            return [
                'message' => 'Bundle purchased successfully.',
                'bundle' => [
                    'id' => (int) $bundle->id,
                    'name' => $bundle->name,
                ],
                'profile' => [
                    'coins' => (int) $updatedProfile->coins,
                    'gems' => (int) $updatedProfile->gems,
                ],
            ];
        });

        return response()->json($result);
    }

    public function tradeCurrency(Request $request, int $tradeId)
    {
        $user = $request->user();

        $result = DB::transaction(function () use ($user, $tradeId) {
            $trade = DB::table('store_currency_trades')
                ->where('id', $tradeId)
                ->where('is_active', 1)
                ->lockForUpdate()
                ->first();

            if (! $trade) {
                abort(404, 'Currency trade not found.');
            }

            if ($trade->from_currency === $trade->to_currency) {
                throw ValidationException::withMessages([
                    'trade' => ['Invalid trade configuration.'],
                ]);
            }

            $profile = DB::table('user_profiles')
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->first();

            if (! $profile) {
                throw ValidationException::withMessages([
                    'profile' => ['User profile not found.'],
                ]);
            }

            $fromCurrency = $trade->from_currency;
            $toCurrency = $trade->to_currency;

            $fromAmount = (int) $trade->from_amount;
            $toAmount = (int) $trade->to_amount;

            if ((int) $profile->{$fromCurrency} < $fromAmount) {
                throw ValidationException::withMessages([
                    $fromCurrency => ["Not enough {$fromCurrency}."],
                ]);
            }

            $updatedCoins = (int) $profile->coins;
            $updatedGems = (int) $profile->gems;

            if ($fromCurrency === 'coins') {
                $updatedCoins -= $fromAmount;
            }

            if ($fromCurrency === 'gems') {
                $updatedGems -= $fromAmount;
            }

            if ($toCurrency === 'coins') {
                $updatedCoins += $toAmount;
            }

            if ($toCurrency === 'gems') {
                $updatedGems += $toAmount;
            }

            DB::table('user_profiles')
                ->where('user_id', $user->id)
                ->update([
                    'coins' => $updatedCoins,
                    'gems' => $updatedGems,
                    'updated_at' => now(),
                ]);

            $this->recordWalletTransaction(
                $user->id,
                $fromCurrency,
                -$fromAmount,
                'spent',
                'currency_trade',
                (int) $trade->id,
                "Currency trade spent: {$fromAmount} {$fromCurrency}"
            );

            $this->recordWalletTransaction(
                $user->id,
                $toCurrency,
                $toAmount,
                'earned',
                'currency_trade',
                (int) $trade->id,
                "Currency trade received: {$toAmount} {$toCurrency}"
            );

            return [
                'message' => 'Currency traded successfully.',
                'trade' => [
                    'id' => (int) $trade->id,
                    'name' => $trade->name,
                    'from_currency' => $fromCurrency,
                    'from_amount' => $fromAmount,
                    'to_currency' => $toCurrency,
                    'to_amount' => $toAmount,
                ],
                'profile' => [
                    'coins' => $updatedCoins,
                    'gems' => $updatedGems,
                ],
            ];
        });

        return response()->json($result);
    }

    private function recordPurchaseHistory(
        int $userId,
        string $purchasableType,
        int $purchasableId,
        string $itemName,
        ?string $itemType,
        int $coinPrice,
        int $gemPrice,
        int $quantity
    ): void {
        DB::table('store_purchase_history')->insert([
            'user_id' => $userId,
            'purchasable_type' => $purchasableType,
            'purchasable_id' => $purchasableId,
            'item_name' => $itemName,
            'item_type' => $itemType,
            'coin_price' => $coinPrice,
            'gem_price' => $gemPrice,
            'quantity' => $quantity,
            'purchased_at' => now(),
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

    private function recordWalletSpend(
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
            'amount' => -abs($amount),
            'transaction_type' => 'spent',
            'source_type' => $sourceType,
            'source_id' => $sourceId,
            'description' => $description,
            'created_by' => null,
            'created_at' => now(),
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