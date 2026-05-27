<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;

class BillboardController extends Controller
{
    public function active()
    {
        $now = now();

        $billboards = DB::table('billboard_images')
            ->where('status', 'active')
            ->where(function ($query) use ($now) {
                $query->whereNull('starts_at')
                    ->orWhere('starts_at', '<=', $now);
            })
            ->where(function ($query) use ($now) {
                $query->whereNull('ends_at')
                    ->orWhere('ends_at', '>=', $now);
            })
            ->orderBy('display_order')
            ->orderByDesc('created_at')
            ->get()
            ->map(function ($billboard) {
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
                    'created_at' => $billboard->created_at,
                    'updated_at' => $billboard->updated_at,
                ];
            });

        return response()->json($billboards);
    }
}