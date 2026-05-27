<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AdminBadgeController extends Controller
{
    public function index()
    {
        $badges = DB::table('badges')
            ->orderBy('display_order')
            ->orderBy('name')
            ->get()
            ->map(function ($badge) {
                return $this->formatBadge($badge);
            });

        return response()->json($badges);
    }

    public function store(Request $request)
    {
        $admin = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'slug' => ['nullable', 'string', 'max:150', 'unique:badges,slug'],
            'description' => ['nullable', 'string'],
            'icon_url' => ['nullable', 'string', 'max:500'],

            'badge_type' => [
                'nullable',
                'in:login_streak,habit_completion,level_milestone,challenge_completion,community_activity,special_event',
            ],

            'condition_key' => ['nullable', 'string', 'max:100'],
            'condition_value' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
            'display_order' => ['nullable', 'integer', 'min:0'],

            // Compatibility fields from current React page
            'icon' => ['nullable', 'string'],
            'requirement_type' => ['nullable', 'string', 'max:100'],
            'requirement_value' => ['nullable', 'integer', 'min:0'],
        ]);

        $slug = $validated['slug'] ?? Str::slug($validated['name']);

        $baseSlug = $slug;
        $counter = 1;

        while (DB::table('badges')->where('slug', $slug)->exists()) {
            $slug = $baseSlug . '-' . $counter;
            $counter++;
        }

        $conditionKey = $validated['condition_key']
            ?? $validated['requirement_type']
            ?? 'manual';

        $conditionValue = $validated['condition_value']
            ?? $validated['requirement_value']
            ?? 0;

        $badgeId = DB::table('badges')->insertGetId([
            'name' => $validated['name'],
            'slug' => $slug,
            'description' => $validated['description'] ?? null,
            'icon_url' => $validated['icon_url'] ?? null,
            'badge_type' => $validated['badge_type'] ?? 'special_event',
            'condition_key' => $conditionKey,
            'condition_value' => $conditionValue,
            'is_active' => $validated['is_active'] ?? true,
            'display_order' => $validated['display_order'] ?? 0,
            'created_by' => $admin->id,
            'updated_by' => $admin->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $badge = DB::table('badges')->where('id', $badgeId)->first();

        return response()->json($this->formatBadge($badge), 201);
    }

    public function update(Request $request, int $badgeId)
    {
        $admin = $request->user();

        $badge = DB::table('badges')
            ->where('id', $badgeId)
            ->first();

        if (! $badge) {
            abort(404, 'Badge not found.');
        }

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:150'],
            'slug' => ['nullable', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
            'icon_url' => ['nullable', 'string', 'max:500'],

            'badge_type' => [
                'sometimes',
                'in:login_streak,habit_completion,level_milestone,challenge_completion,community_activity,special_event',
            ],

            'condition_key' => ['nullable', 'string', 'max:100'],
            'condition_value' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
            'display_order' => ['nullable', 'integer', 'min:0'],

            // Compatibility fields from current React page
            'icon' => ['nullable', 'string'],
            'requirement_type' => ['nullable', 'string', 'max:100'],
            'requirement_value' => ['nullable', 'integer', 'min:0'],
        ]);

        $updateData = [
            'updated_by' => $admin->id,
            'updated_at' => now(),
        ];

        foreach ([
            'name',
            'description',
            'icon_url',
            'badge_type',
            'condition_key',
            'condition_value',
            'is_active',
            'display_order',
        ] as $field) {
            if (array_key_exists($field, $validated)) {
                $updateData[$field] = $validated[$field];
            }
        }

        if (array_key_exists('requirement_type', $validated)) {
            $updateData['condition_key'] = $validated['requirement_type'];
        }

        if (array_key_exists('requirement_value', $validated)) {
            $updateData['condition_value'] = $validated['requirement_value'];
        }

        if (array_key_exists('slug', $validated) && $validated['slug']) {
            $slugExists = DB::table('badges')
                ->where('slug', $validated['slug'])
                ->where('id', '!=', $badgeId)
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

        DB::table('badges')
            ->where('id', $badgeId)
            ->update($updateData);

        $updatedBadge = DB::table('badges')
            ->where('id', $badgeId)
            ->first();

        return response()->json($this->formatBadge($updatedBadge));
    }

    private function formatBadge(object $badge): array
    {
        return [
            'id' => $badge->id,
            'name' => $badge->name,
            'slug' => $badge->slug,
            'description' => $badge->description,
            'icon' => null,
            'icon_url' => $badge->icon_url,
            'badge_type' => $badge->badge_type,
            'condition_key' => $badge->condition_key,
            'condition_value' => $badge->condition_value,
            'requirement_type' => $badge->condition_key,
            'requirement_value' => $badge->condition_value,
            'is_active' => (bool) $badge->is_active,
            'display_order' => $badge->display_order,
            'created_by' => $badge->created_by,
            'updated_by' => $badge->updated_by,
            'created_at' => $badge->created_at,
            'updated_at' => $badge->updated_at,
        ];
    }
}