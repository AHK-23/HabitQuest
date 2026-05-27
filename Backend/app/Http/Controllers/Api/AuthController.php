<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Models\User;
use App\Models\UserProfile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Storage;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::with(['profile'])
            ->where('email', $validated['email'])
            ->first();

        if (! $user || ! Hash::check($validated['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The email or password is incorrect.'],
            ]);
        }

        $this->autoUnsuspendIfExpired($user);

        $user->refresh();
        $user->load(['profile']);

        if ($user->status === 'banned' || $user->status === 'suspended') {
            return response()->json([
                'message' => $this->blockedLoginMessage($user),
                'blocked' => true,
                'block_type' => $user->status,
                'user' => [
                    'id' => (int) $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'status' => $user->status,
                    'suspended_until' => $user->suspended_until,
                    'banned_at' => $user->banned_at,
                    'moderation_reason' => $user->moderation_reason,
                ],
                'appeal' => $this->getAppealState($user->id),
            ], 423);
        }

        $token = $user->createToken('habitquest-token')->plainTextToken;

        DB::table('users')
            ->where('id', $user->id)
            ->update([
                'last_login_at' => now(),
                'updated_at' => now(),
            ]);

        return response()->json([
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => $this->formatAuthUser($user),
        ]);
    }

    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
        ]);

        $user = DB::transaction(function () use ($validated) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'role' => 'user',
                'status' => 'active',
            ]);

            $userRole = Role::where('name', 'user')->first();

            if ($userRole) {
                $user->roles()->sync([$userRole->id]);
            }

            UserProfile::create([
                'user_id' => $user->id,
                'total_xp' => 0,
                'current_level' => 1,
                'coins' => 0,
                'gems' => 0,
                'active_profile_frame_id' => null,
            ]);

            return $user;
        });

        $user->load(['profile']);

        $token = $user->createToken('habitquest-token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => $this->formatAuthUser($user),
        ], 201);
    }

    public function me(Request $request)
    {
        $user = $request->user()->load(['profile']);

        return response()->json($this->formatAuthUser($user));
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logged out successfully',
        ]);
    }

    private function autoUnsuspendIfExpired(User $user): void
    {
        if ($user->status !== 'suspended') {
            return;
        }

        if (! $user->suspended_until) {
            return;
        }

        if (now()->lessThan($user->suspended_until)) {
            return;
        }

        DB::table('users')
            ->where('id', $user->id)
            ->update([
                'status' => 'active',
                'suspended_until' => null,
                'moderation_reason' => null,
                'updated_at' => now(),
            ]);
    }

    private function blockedLoginMessage(User $user): string
    {
        if ($user->status === 'banned') {
            return 'Your account has been banned.';
        }

        if ($user->status === 'suspended') {
            $daysLeft = 1;

            if ($user->suspended_until) {
                $daysLeft = max(1, now()->diffInDays($user->suspended_until, false) + 1);
            }

            return "Your account has been suspended for {$daysLeft} day(s).";
        }

        return 'Your account is restricted.';
    }

    private function getAppealState(int $userId): array
    {
        $latestAppeal = DB::table('ban_appeals')
            ->where('user_id', $userId)
            ->orderByDesc('created_at')
            ->first();

        $pendingAppeal = DB::table('ban_appeals')
            ->where('user_id', $userId)
            ->where('status', 'pending')
            ->orderByDesc('created_at')
            ->first();

        if ($pendingAppeal) {
            return [
                'status' => 'pending',
                'can_submit' => false,
                'message' => 'Your appeal is pending review.',
                'appeal_id' => (int) $pendingAppeal->id,
            ];
        }

        if ($latestAppeal && $latestAppeal->status === 'accepted') {
            return [
                'status' => 'accepted',
                'can_submit' => false,
                'message' => 'Your previous appeal was accepted.',
                'appeal_id' => (int) $latestAppeal->id,
            ];
        }

        if ($latestAppeal && $latestAppeal->status === 'rejected') {
            return [
                'status' => 'rejected',
                'can_submit' => true,
                'message' => 'Your previous appeal was rejected. You may submit another appeal.',
                'appeal_id' => (int) $latestAppeal->id,
            ];
        }

        return [
            'status' => null,
            'can_submit' => true,
            'message' => 'You may submit an appeal.',
            'appeal_id' => null,
        ];
    }

    private function formatAuthUser(User $user): array
    {
        $role = $user->role ?: 'user';
        $isStaff = in_array($role, ['super_admin', 'admin', 'moderator'], true);

        return [
            'id' => (int) $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'avatar_url' => $user->avatar_url,
            'role' => $role,
            'roles' => [$role],
            'status' => $user->status,
            'muted_until' => $user->muted_until ?? null,
            'suspended_until' => $user->suspended_until ?? null,
            'banned_at' => $user->banned_at ?? null,
            'moderation_reason' => $user->moderation_reason ?? null,
            'profile' => $isStaff ? null : $this->formatUserProfile($user),
            'has_level_system' => ! $isStaff,
        ];
    }
    private function formatUserProfile(User $user): ?array
{
    if (! $user->profile) {
        return null;
    }

    $profile = $user->profile;

    $activeFrame = null;

    if ($profile->active_profile_frame_id) {
        $frame = DB::table('inventory_items')
            ->where('id', $profile->active_profile_frame_id)
            ->where('item_type', 'profile_frame')
            ->where('is_active', 1)
            ->select('id', 'name', 'slug', 'image_url', 'description')
            ->first();

        if ($frame) {
            $activeFrame = [
                'id' => (int) $frame->id,
                'name' => $frame->name,
                'slug' => $frame->slug,
                'image_url' => $frame->image_url,
                'description' => $frame->description,
            ];
        }
    }

    return [
        'user_id' => (int) $profile->user_id,
        'total_xp' => (int) $profile->total_xp,
        'current_level' => (int) $profile->current_level,
        'coins' => (int) $profile->coins,
        'gems' => (int) $profile->gems,
        'active_profile_frame_id' => $profile->active_profile_frame_id
            ? (int) $profile->active_profile_frame_id
            : null,
        'active_profile_frame' => $activeFrame,
        'created_at' => $profile->created_at,
        'updated_at' => $profile->updated_at,
    ];
}
public function updateAvatar(Request $request)
{
    $request->validate([
        'avatar' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
    ]);

    $authUser = $request->user();

    $path = $request->file('avatar')->store('profile-avatars', 'public');

    $publicPath = 'storage/' . $path;

    DB::table('users')
        ->where('id', $authUser->id)
        ->update([
            'avatar_url' => $publicPath,
            'updated_at' => now(),
        ]);

    $freshUser = User::with(['profile'])
        ->where('id', $authUser->id)
        ->first();

    return response()->json([
        'message' => 'Profile picture updated successfully.',
        'user' => $this->formatAuthUser($freshUser),
    ]);
}
public function forgotPasswordDemo(Request $request)
{
    $validated = $request->validate([
        'email' => ['required', 'email'],
    ]);

    $user = User::where('email', $validated['email'])->first();

    /*
     | For demo/security style:
     | If email does not exist, still show normal reset-link message.
     | This avoids exposing whether an account exists.
     */
    if (! $user) {
        return response()->json([
            'status' => 'sent',
            'message' => 'HabitQuest has sent you the password reset link. Please check your email.',
        ]);
    }

    if ($user->status === 'banned') {
        return response()->json([
            'status' => 'banned',
            'message' => 'Your account is banned. You can submit a ban appeal for admin review.',
            'can_submit_appeal' => true,
        ], 423);
    }

    if ($user->status === 'suspended') {
        $suspendedUntil = $user->suspended_until;

        if ($suspendedUntil && now()->lt($suspendedUntil)) {
            $daysLeft = max(1, now()->diffInDays($suspendedUntil, false));

            return response()->json([
                'status' => 'suspended',
                'message' => "Your account is suspended. Please wait {$daysLeft} day(s) until the suspension is over, or submit a ban appeal.",
                'days_left' => $daysLeft,
                'suspended_until' => $suspendedUntil,
                'can_submit_appeal' => true,
            ], 423);
        }
    }

    return response()->json([
        'status' => 'sent',
        'message' => 'HabitQuest has sent you the password reset link. Please check your email.',
    ]);
}
}