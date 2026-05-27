<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminBillboardController extends Controller
{
    public function index()
    {
        $billboards = DB::table('billboard_images')
            ->orderBy('display_order')
            ->orderByDesc('created_at')
            ->get()
            ->map(function ($billboard) {
                return $this->formatBillboard($billboard);
            });

        return response()->json($billboards);
    }

    public function store(Request $request)
    {
        $admin = $request->user();

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'subtitle' => ['nullable', 'string', 'max:255'],
            'image_url' => ['required', 'string', 'max:500'],
            'link_url' => ['nullable', 'string', 'max:500'],
            'status' => ['required', 'in:active,inactive,scheduled,expired'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'display_order' => ['nullable', 'integer', 'min:0'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date'],
        ]);

        $displayOrder = $validated['display_order']
            ?? $validated['sort_order']
            ?? 0;

        $billboardId = DB::table('billboard_images')->insertGetId([
            'title' => $validated['title'],
            'subtitle' => $validated['subtitle'] ?? null,
            'image_url' => $validated['image_url'],
            'link_url' => $validated['link_url'] ?? null,
            'display_order' => $displayOrder,
            'status' => $validated['status'],
            'starts_at' => $validated['starts_at'] ?? null,
            'ends_at' => $validated['ends_at'] ?? null,
            'created_by' => $admin->id,
            'updated_by' => $admin->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $billboard = DB::table('billboard_images')
            ->where('id', $billboardId)
            ->first();

        return response()->json($this->formatBillboard($billboard), 201);
    }

    public function update(Request $request, int $billboardId)
    {
        $admin = $request->user();

        $billboard = DB::table('billboard_images')
            ->where('id', $billboardId)
            ->first();

        if (! $billboard) {
            abort(404, 'Billboard image not found.');
        }

        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:150'],
            'subtitle' => ['nullable', 'string', 'max:255'],
            'image_url' => ['sometimes', 'string', 'max:500'],
            'link_url' => ['nullable', 'string', 'max:500'],
            'status' => ['sometimes', 'in:active,inactive,scheduled,expired'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'display_order' => ['nullable', 'integer', 'min:0'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date'],
        ]);

        $updateData = [
            'updated_by' => $admin->id,
            'updated_at' => now(),
        ];

        foreach (['title', 'subtitle', 'image_url', 'link_url', 'status', 'starts_at', 'ends_at'] as $field) {
            if (array_key_exists($field, $validated)) {
                $updateData[$field] = $validated[$field];
            }
        }

        if (array_key_exists('display_order', $validated)) {
            $updateData['display_order'] = $validated['display_order'];
        }

        if (array_key_exists('sort_order', $validated)) {
            $updateData['display_order'] = $validated['sort_order'];
        }

        DB::table('billboard_images')
            ->where('id', $billboardId)
            ->update($updateData);

        $updatedBillboard = DB::table('billboard_images')
            ->where('id', $billboardId)
            ->first();

        return response()->json($this->formatBillboard($updatedBillboard));
    }

    public function destroy(int $billboardId)
    {
        $billboard = DB::table('billboard_images')
            ->where('id', $billboardId)
            ->first();

        if (! $billboard) {
            abort(404, 'Billboard image not found.');
        }

        DB::table('billboard_images')
            ->where('id', $billboardId)
            ->delete();

        return response()->json([
            'message' => 'Billboard image deleted successfully.',
        ]);
    }

    private function formatBillboard(object $billboard): array
    {
        return [
            'id' => $billboard->id,
            'title' => $billboard->title,
            'subtitle' => $billboard->subtitle,
            'image_url' => $billboard->image_url,
            'link_url' => $billboard->link_url,
            'status' => $billboard->status,
            'sort_order' => $billboard->display_order,
            'display_order' => $billboard->display_order,
            'starts_at' => $billboard->starts_at,
            'ends_at' => $billboard->ends_at,
            'created_by' => $billboard->created_by,
            'updated_by' => $billboard->updated_by,
            'created_at' => $billboard->created_at,
            'updated_at' => $billboard->updated_at,
        ];
    }
}