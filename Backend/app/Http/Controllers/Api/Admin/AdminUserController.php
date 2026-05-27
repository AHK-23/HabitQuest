<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AdminUserController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->query('search');
        $status = $request->query('status');
        $role = $request->query('role');

        $users = DB::table('users')
            ->leftJoin('user_profiles', 'users.id', '=', 'user_profiles.user_id')
            ->when($search, function ($query) use ($search) {
                $query->where(function ($innerQuery) use ($search) {
                    $innerQuery
                        ->where('users.name', 'like', "%{$search}%")
                        ->orWhere('users.email', 'like', "%{$search}%");
                });
            })
            ->when($status, function ($query) use ($status) {
                $query->where('users.status', $status);
            })
            ->when($role, function ($query) use ($role) {
                $query->where('users.role', $role);
            })
            ->select(
                'users.id',
                'users.name',
                'users.email',
                'users.avatar_url',
                'users.role',
                'users.status',
                'users.muted_until',
                'users.suspended_until',
                'users.banned_at',
                'users.moderation_reason',
                'users.last_login_at',
                'users.created_at',
                'user_profiles.total_xp',
                'user_profiles.current_level',
                'user_profiles.coins',
                'user_profiles.gems'
            )
            ->orderByDesc('users.created_at')
            ->get()
            ->map(function ($user) {
                $isStaff = in_array($user->role, ['super_admin', 'admin', 'moderator'], true);

                return [
                    'id' => (int) $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'avatar_url' => $user->avatar_url,
                    'role' => $user->role,
                    'status' => $user->status,
                    'muted_until' => $user->muted_until,
                    'suspended_until' => $user->suspended_until,
                    'banned_at' => $user->banned_at,
                    'moderation_reason' => $user->moderation_reason,
                    'last_login_at' => $user->last_login_at,
                    'created_at' => $user->created_at,

                    // Admin/super admin/moderator should not be displayed as level users.
                    'total_xp' => $isStaff ? null : (int) ($user->total_xp ?? 0),
                    'current_level' => $isStaff ? null : (int) ($user->current_level ?? 1),
                    'coins' => $isStaff ? null : (int) ($user->coins ?? 0),
                    'gems' => $isStaff ? null : (int) ($user->gems ?? 0),
                    'has_level_system' => ! $isStaff,
                ];
            });

        $stats = [
            'total_users' => DB::table('users')->count(),
            'active_users' => DB::table('users')->where('status', 'active')->count(),
            'muted_users' => DB::table('users')->where('status', 'muted')->count(),
            'suspended_users' => DB::table('users')->where('status', 'suspended')->count(),
            'banned_users' => DB::table('users')->where('status', 'banned')->count(),
            'moderators' => DB::table('users')->where('role', 'moderator')->count(),
            'admins' => DB::table('users')->where('role', 'admin')->count(),
            'super_admins' => DB::table('users')->where('role', 'super_admin')->count(),
        ];

        return response()->json([
            'stats' => $stats,
            'users' => $users,
        ]);
    }

    public function updateStatus(Request $request, int $userId)
    {
        $validated = $request->validate([
            'status' => ['required', 'string', 'in:active,banned,muted,suspended'],
            'reason' => ['nullable', 'string', 'max:255'],
            'duration_days' => ['nullable', 'integer', 'min:1', 'max:31'],
        ]);

        return match ($validated['status']) {
            'active' => $this->setActive($request, $userId),
            'banned' => $this->ban($request, $userId),
            'muted' => $this->mute($request, $userId),
            'suspended' => $this->suspend($request, $userId),
        };
    }

    public function mute(Request $request, int $userId)
    {
        $validated = $request->validate([
            'duration_days' => ['required', 'integer', 'min:1', 'max:31'],
            'reason' => ['nullable', 'string', 'max:255'],
        ]);

        $target = $this->getTargetUser($userId);
        $this->protectStaffTarget($request->user(), $target);

        $mutedUntil = now()->addDays((int) $validated['duration_days']);

        DB::table('users')
            ->where('id', $userId)
            ->update([
                'status' => 'muted',
                'muted_until' => $mutedUntil,
                'suspended_until' => null,
                'banned_at' => null,
                'moderation_reason' => $validated['reason'] ?? null,
                'updated_at' => now(),
            ]);

        $this->writeAuditLog(
            request: $request,
            action: 'mute_user',
            targetType: 'user',
            targetId: $userId,
            description: "Muted user {$target->email} for {$validated['duration_days']} day(s).",
            metadata: [
                'duration_days' => (int) $validated['duration_days'],
                'muted_until' => $mutedUntil->toDateTimeString(),
                'reason' => $validated['reason'] ?? null,
            ]
        );

        return response()->json([
            'message' => 'User muted successfully.',
            'user_id' => $userId,
            'muted_until' => $mutedUntil->toDateTimeString(),
        ]);
    }

    public function unmute(Request $request, int $userId)
    {
        $target = $this->getTargetUser($userId);
        $this->protectStaffTarget($request->user(), $target);

        DB::table('users')
            ->where('id', $userId)
            ->update([
                'status' => 'active',
                'muted_until' => null,
                'moderation_reason' => null,
                'updated_at' => now(),
            ]);

        $this->writeAuditLog(
            request: $request,
            action: 'unmute_user',
            targetType: 'user',
            targetId: $userId,
            description: "Unmuted user {$target->email}.",
            metadata: []
        );

        return response()->json([
            'message' => 'User unmuted successfully.',
            'user_id' => $userId,
        ]);
    }

    public function suspend(Request $request, int $userId)
    {
        $validated = $request->validate([
            'duration_days' => ['required', 'integer', 'min:1', 'max:31'],
            'reason' => ['nullable', 'string', 'max:255'],
        ]);

        $target = $this->getTargetUser($userId);
        $this->protectStaffTarget($request->user(), $target);

        $suspendedUntil = now()->addDays((int) $validated['duration_days']);

        DB::table('users')
            ->where('id', $userId)
            ->update([
                'status' => 'suspended',
                'muted_until' => null,
                'suspended_until' => $suspendedUntil,
                'banned_at' => null,
                'moderation_reason' => $validated['reason'] ?? null,
                'updated_at' => now(),
            ]);

        $this->writeAuditLog(
            request: $request,
            action: 'suspend_user',
            targetType: 'user',
            targetId: $userId,
            description: "Suspended user {$target->email} for {$validated['duration_days']} day(s).",
            metadata: [
                'duration_days' => (int) $validated['duration_days'],
                'suspended_until' => $suspendedUntil->toDateTimeString(),
                'reason' => $validated['reason'] ?? null,
            ]
        );

        return response()->json([
            'message' => 'User suspended successfully.',
            'user_id' => $userId,
            'suspended_until' => $suspendedUntil->toDateTimeString(),
        ]);
    }

    public function unsuspend(Request $request, int $userId)
    {
        $target = $this->getTargetUser($userId);
        $this->protectStaffTarget($request->user(), $target);

        DB::table('users')
            ->where('id', $userId)
            ->update([
                'status' => 'active',
                'suspended_until' => null,
                'moderation_reason' => null,
                'updated_at' => now(),
            ]);

        $this->writeAuditLog(
            request: $request,
            action: 'unsuspend_user',
            targetType: 'user',
            targetId: $userId,
            description: "Unsuspended user {$target->email}.",
            metadata: []
        );

        return response()->json([
            'message' => 'User unsuspended successfully.',
            'user_id' => $userId,
        ]);
    }

    public function ban(Request $request, int $userId)
    {
        $validated = $request->validate([
            'reason' => ['nullable', 'string', 'max:255'],
        ]);

        $target = $this->getTargetUser($userId);
        $this->protectStaffTarget($request->user(), $target);

        DB::table('users')
            ->where('id', $userId)
            ->update([
                'status' => 'banned',
                'muted_until' => null,
                'suspended_until' => null,
                'banned_at' => now(),
                'moderation_reason' => $validated['reason'] ?? null,
                'updated_at' => now(),
            ]);

        $this->writeAuditLog(
            request: $request,
            action: 'ban_user',
            targetType: 'user',
            targetId: $userId,
            description: "Banned user {$target->email}.",
            metadata: [
                'reason' => $validated['reason'] ?? null,
            ]
        );

        return response()->json([
            'message' => 'User banned successfully.',
            'user_id' => $userId,
        ]);
    }

    public function unban(Request $request, int $userId)
    {
        $target = $this->getTargetUser($userId);
        $this->protectStaffTarget($request->user(), $target);

        DB::table('users')
            ->where('id', $userId)
            ->update([
                'status' => 'active',
                'banned_at' => null,
                'moderation_reason' => null,
                'updated_at' => now(),
            ]);

        $this->writeAuditLog(
            request: $request,
            action: 'unban_user',
            targetType: 'user',
            targetId: $userId,
            description: "Unbanned user {$target->email}.",
            metadata: []
        );

        return response()->json([
            'message' => 'User unbanned successfully.',
            'user_id' => $userId,
        ]);
    }

    public function makeModerator(Request $request, int $userId)
    {
        $target = $this->getTargetUser($userId);

        if ($target->role === 'super_admin') {
            throw ValidationException::withMessages([
                'role' => ['Super admin role cannot be changed.'],
            ]);
        }

        DB::table('users')
            ->where('id', $userId)
            ->update([
                'role' => 'moderator',
                'status' => 'active',
                'muted_until' => null,
                'suspended_until' => null,
                'banned_at' => null,
                'moderation_reason' => null,
                'updated_at' => now(),
            ]);

        $this->writeAuditLog(
            request: $request,
            action: 'make_moderator',
            targetType: 'user',
            targetId: $userId,
            description: "Made user {$target->email} a moderator.",
            metadata: [
                'previous_role' => $target->role,
                'new_role' => 'moderator',
            ]
        );

        return response()->json([
            'message' => 'User is now a moderator.',
            'user_id' => $userId,
        ]);
    }

    public function removeModerator(Request $request, int $userId)
    {
        $target = $this->getTargetUser($userId);

        if ($target->role !== 'moderator') {
            throw ValidationException::withMessages([
                'role' => ['This user is not a moderator.'],
            ]);
        }

        DB::table('users')
            ->where('id', $userId)
            ->update([
                'role' => 'user',
                'updated_at' => now(),
            ]);

        $this->writeAuditLog(
            request: $request,
            action: 'remove_moderator',
            targetType: 'user',
            targetId: $userId,
            description: "Removed moderator role from {$target->email}.",
            metadata: [
                'previous_role' => 'moderator',
                'new_role' => 'user',
            ]
        );

        return response()->json([
            'message' => 'Moderator role removed.',
            'user_id' => $userId,
        ]);
    }

    public function adjustStats(Request $request, int $userId)
    {
        $validated = $request->validate([
            'coins' => ['nullable', 'integer', 'min:0'],
            'gems' => ['nullable', 'integer', 'min:0'],
            'total_xp' => ['nullable', 'integer', 'min:0'],
            'current_level' => ['nullable', 'integer', 'min:1'],
        ]);

        $target = $this->getTargetUser($userId);

        if (in_array($target->role, ['super_admin', 'admin', 'moderator'], true)) {
            throw ValidationException::withMessages([
                'user' => ['Staff accounts do not use level, XP, coins, or gems.'],
            ]);
        }

        $profile = DB::table('user_profiles')->where('user_id', $userId)->first();

        if (! $profile) {
            DB::table('user_profiles')->insert([
                'user_id' => $userId,
                'total_xp' => $validated['total_xp'] ?? 0,
                'current_level' => $validated['current_level'] ?? 1,
                'coins' => $validated['coins'] ?? 0,
                'gems' => $validated['gems'] ?? 0,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } else {
            DB::table('user_profiles')
                ->where('user_id', $userId)
                ->update([
                    'total_xp' => $validated['total_xp'] ?? $profile->total_xp,
                    'current_level' => $validated['current_level'] ?? $profile->current_level,
                    'coins' => $validated['coins'] ?? $profile->coins,
                    'gems' => $validated['gems'] ?? $profile->gems,
                    'updated_at' => now(),
                ]);
        }

        $this->writeAuditLog(
            request: $request,
            action: 'adjust_user_stats',
            targetType: 'user',
            targetId: $userId,
            description: "Adjusted stats for user {$target->email}.",
            metadata: $validated
        );

        return response()->json([
            'message' => 'User stats updated successfully.',
            'user_id' => $userId,
        ]);
    }

    private function setActive(Request $request, int $userId)
    {
        $target = $this->getTargetUser($userId);
        $this->protectStaffTarget($request->user(), $target);

        DB::table('users')
            ->where('id', $userId)
            ->update([
                'status' => 'active',
                'muted_until' => null,
                'suspended_until' => null,
                'banned_at' => null,
                'moderation_reason' => null,
                'updated_at' => now(),
            ]);

        $this->writeAuditLog(
            request: $request,
            action: 'set_user_active',
            targetType: 'user',
            targetId: $userId,
            description: "Set user {$target->email} to active.",
            metadata: []
        );

        return response()->json([
            'message' => 'User status set to active.',
            'user_id' => $userId,
        ]);
    }

    private function getTargetUser(int $userId): object
    {
        $target = DB::table('users')->where('id', $userId)->first();

        if (! $target) {
            abort(404, 'User not found.');
        }

        return $target;
    }

    private function protectStaffTarget(object $actor, object $target): void
    {
        if ((int) $actor->id === (int) $target->id) {
            throw ValidationException::withMessages([
                'user' => ['You cannot moderate your own account.'],
            ]);
        }

        if ($target->role === 'super_admin') {
            throw ValidationException::withMessages([
                'user' => ['Super admin accounts cannot be moderated.'],
            ]);
        }

        if ($target->role === 'admin' && $actor->role !== 'super_admin') {
            throw ValidationException::withMessages([
                'user' => ['Only super admins can moderate admin accounts.'],
            ]);
        }

        if ($target->role === 'moderator' && ! in_array($actor->role, ['super_admin', 'admin'], true)) {
            throw ValidationException::withMessages([
                'user' => ['Only admins and super admins can moderate moderator accounts.'],
            ]);
        }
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