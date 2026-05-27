<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class ReportModeratorAccess
{
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user();

        if (! $user || ! in_array($user->role, ['super_admin', 'admin', 'moderator'], true)) {
            return response()->json([
                'message' => 'Report moderation access required.',
            ], 403);
        }

        return $next($request);
    }
}