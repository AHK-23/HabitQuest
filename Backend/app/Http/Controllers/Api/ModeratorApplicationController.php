<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ModeratorApplicationController extends Controller
{
    public function status(Request $request)
    {
        $user = $request->user();

        $latestApplication = DB::table('moderator_applications')
            ->where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->first();

        $isModerator = $user->role === 'moderator';

        $canApply = true;
        $status = 'not_applied';
        $message = 'You can apply to become a moderator.';
        $daysLeft = 0;
        $reapplyAt = null;

        if ($isModerator) {
            $canApply = false;
            $status = 'approved';
            $message = 'You are already a moderator.';
        } elseif ($latestApplication) {
            if ($latestApplication->status === 'pending') {
                $canApply = false;
                $status = 'pending';
                $message = 'Your moderator application is pending review.';
            }

            if ($latestApplication->status === 'approved') {
                $canApply = false;
                $status = 'approved';
                $message = 'Your moderator application was approved.';
            }

            if ($latestApplication->status === 'rejected') {
                $rejectedAt = $latestApplication->reviewed_at
                    ? Carbon::parse($latestApplication->reviewed_at)
                    : Carbon::parse($latestApplication->updated_at);

                $reapplyDate = $rejectedAt->copy()->addDays(14);
                $reapplyAt = $reapplyDate->toDateTimeString();

                if (now()->lt($reapplyDate)) {
                    $canApply = false;
                    $status = 'rejected_waiting';
                    $daysLeft = max(1, now()->diffInDays($reapplyDate, false));
                    $message = "Your application was rejected. You can apply again in {$daysLeft} day(s).";
                } else {
                    $canApply = true;
                    $status = 'rejected_can_reapply';
                    $message = 'Your previous application was rejected, but you can apply again now.';
                }
            }
        }

        return response()->json([
            'can_apply' => $canApply,
            'status' => $status,
            'message' => $message,
            'days_left' => $daysLeft,
            'reapply_at' => $reapplyAt,
            'is_moderator' => $isModerator,
            'latest_application' => $latestApplication ? [
                'id' => (int) $latestApplication->id,
                'reason' => $latestApplication->reason,
                'status' => $latestApplication->status,
                'reviewed_by_user_id' => $latestApplication->reviewed_by_user_id
                    ? (int) $latestApplication->reviewed_by_user_id
                    : null,
                'reviewed_at' => $latestApplication->reviewed_at,
                'admin_note' => $latestApplication->admin_note,
                'created_at' => $latestApplication->created_at,
                'updated_at' => $latestApplication->updated_at,
            ] : null,
        ]);
    }

    public function store(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'reason' => ['required', 'string', 'min:20', 'max:2000'],
        ]);

        if ($user->role === 'moderator') {
            throw ValidationException::withMessages([
                'moderator' => ['You are already a moderator.'],
            ]);
        }

        if (in_array($user->role, ['admin', 'super_admin'], true)) {
            throw ValidationException::withMessages([
                'moderator' => ['Admin accounts do not need to apply for moderator.'],
            ]);
        }

        $latestApplication = DB::table('moderator_applications')
            ->where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->first();

        if ($latestApplication && $latestApplication->status === 'pending') {
            throw ValidationException::withMessages([
                'application' => ['You already have a pending moderator application.'],
            ]);
        }

        if ($latestApplication && $latestApplication->status === 'approved') {
            throw ValidationException::withMessages([
                'application' => ['Your moderator application was already approved.'],
            ]);
        }

        if ($latestApplication && $latestApplication->status === 'rejected') {
            $rejectedAt = $latestApplication->reviewed_at
                ? Carbon::parse($latestApplication->reviewed_at)
                : Carbon::parse($latestApplication->updated_at);

            $reapplyDate = $rejectedAt->copy()->addDays(14);

            if (now()->lt($reapplyDate)) {
                $daysLeft = max(1, now()->diffInDays($reapplyDate, false));

                throw ValidationException::withMessages([
                    'application' => ["You can apply again in {$daysLeft} day(s)."],
                ]);
            }
        }

        $applicationId = DB::table('moderator_applications')->insertGetId([
            'user_id' => $user->id,
            'reason' => $validated['reason'],
            'status' => 'pending',
            'reviewed_by_user_id' => null,
            'reviewed_at' => null,
            'admin_note' => null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json([
            'message' => 'Moderator application submitted successfully. Please wait for admin review.',
            'application_id' => $applicationId,
        ], 201);
    }
}