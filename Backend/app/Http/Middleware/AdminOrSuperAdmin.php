<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class AdminOrSuperAdmin
{
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user();

        if (! $user || ! in_array($user->role, ['admin', 'super_admin'], true)) {
            return response()->json([
                'message' => 'Admin access required.',
            ], 403);
        }

        return $next($request);
    }
}