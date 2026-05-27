<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class BanAppealController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'appeal_reason' => ['required', 'string', 'min:10', 'max:2000'],
        ]);

        $user = DB::table('users')
            ->where('email', $validated['email'])
            ->first();

        if (! $user) {
            throw ValidationException::withMessages([
                'email' => ['User account not found.'],
            ]);
        }

        if (! in_array($user->status, ['banned', 'suspended'], true)) {
            throw ValidationException::withMessages([
                'appeal' => ['This account is not banned or suspended.'],
            ]);
        }

        $pendingAppeal = DB::table('ban_appeals')
            ->where('user_id', $user->id)
            ->where('status', 'pending')
            ->exists();

        if ($pendingAppeal) {
            throw ValidationException::withMessages([
                'appeal' => ['You already have a pending appeal. Please wait for admin review.'],
            ]);
        }

        $appealId = DB::table('ban_appeals')->insertGetId([
            'user_id' => $user->id,
            'email' => $user->email,
            'appeal_reason' => $validated['appeal_reason'],
            'status' => 'pending',
            'reviewed_by' => null,
            'reviewed_at' => null,
            'admin_note' => null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json([
            'message' => 'Appeal submitted successfully. Please wait for admin review.',
            'appeal_id' => $appealId,
            'status' => 'pending',
        ], 201);
    }

    public function status(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
        ]);

        $user = DB::table('users')
            ->where('email', $validated['email'])
            ->first();

        if (! $user) {
            throw ValidationException::withMessages([
                'email' => ['User account not found.'],
            ]);
        }

        $latestAppeal = DB::table('ban_appeals')
            ->where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->first();

        $pendingAppeal = DB::table('ban_appeals')
            ->where('user_id', $user->id)
            ->where('status', 'pending')
            ->orderByDesc('created_at')
            ->first();

        if ($pendingAppeal) {
            return response()->json([
                'account_status' => $user->status,
                'appeal_status' => 'pending',
                'can_submit' => false,
                'message' => 'Your appeal is pending review.',
                'appeal_id' => (int) $pendingAppeal->id,
            ]);
        }

        if (! $latestAppeal) {
            return response()->json([
                'account_status' => $user->status,
                'appeal_status' => null,
                'can_submit' => in_array($user->status, ['banned', 'suspended'], true),
                'message' => 'No appeal submitted yet.',
                'appeal_id' => null,
            ]);
        }

        return response()->json([
            'account_status' => $user->status,
            'appeal_status' => $latestAppeal->status,
            'can_submit' => in_array($user->status, ['banned', 'suspended'], true)
                && $latestAppeal->status === 'rejected',
            'message' => $this->messageForStatus($latestAppeal->status),
            'appeal_id' => (int) $latestAppeal->id,
        ]);
    }

    private function messageForStatus(string $status): string
    {
        return match ($status) {
            'pending' => 'Your appeal is pending review.',
            'accepted' => 'Your appeal was accepted. Please try logging in again.',
            'rejected' => 'Your appeal was rejected. You may submit another appeal.',
            default => 'No appeal status available.',
        };
    }
}