<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class LeaderboardController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $adminUserIds = DB::table('role_user')
            ->join('roles', 'role_user.role_id', '=', 'roles.id')
            ->whereIn('roles.name', ['admin', 'super_admin'])
            ->pluck('role_user.user_id')
            ->toArray();

        $rankedUsers = DB::table('users')
            ->leftJoin('user_profiles', 'users.id', '=', 'user_profiles.user_id')
            ->where('users.status', 'active')
            ->whereNotIn('users.id', $adminUserIds)
            ->select(
                'users.id as user_id',
                'users.name',
                'users.avatar_url',
                DB::raw('COALESCE(user_profiles.total_xp, 0) as total_xp'),
                DB::raw('COALESCE(user_profiles.current_level, 1) as current_level')
            )
            ->orderByDesc(DB::raw('COALESCE(user_profiles.total_xp, 0)'))
            ->orderBy('users.id')
            ->get()
            ->values()
            ->map(function ($leaderboardUser, int $index) {
                return [
                    'user_id' => (int) $leaderboardUser->user_id,
                    'name' => $leaderboardUser->name,
                    'avatar_url' => $leaderboardUser->avatar_url,
                    'total_xp' => (int) $leaderboardUser->total_xp,
                    'current_level' => (int) $leaderboardUser->current_level,
                    'rank' => $index + 1,
                ];
            });

        $topUsers = $rankedUsers->take(10)->values();

        $currentUser = $rankedUsers->firstWhere('user_id', (int) $user->id);

        return response()->json([
            'top_users' => $topUsers,
            'current_user' => $currentUser,
        ]);
    }
}