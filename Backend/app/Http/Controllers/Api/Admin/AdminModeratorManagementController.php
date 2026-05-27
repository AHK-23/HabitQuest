<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AdminModeratorManagementController extends Controller
{
    public function index(Request $request)
    {
        $pendingApplications = DB::table('moderator_applications')
            ->join('users', 'moderator_applications.user_id', '=', 'users.id')
            ->where('moderator_applications.status', 'pending')
            ->select(
                'moderator_applications.id',
                'moderator_applications.user_id',
                'users.name as user_name',
                'users.email as user_email',
                'users.role as user_role',
                'users.status as user_status',
                'moderator_applications.reason',
                'moderator_applications.status',
                'moderator_applications.reviewed_by_user_id',
                'moderator_applications.reviewed_at',
                'moderator_applications.admin_note',
                'moderator_applications.created_at',
                'moderator_applications.updated_at'
            )
            ->orderByDesc('moderator_applications.created_at')
            ->get()
            ->map(function ($application) {
                return [
                    'id' => (int) $application->id,
                    'user_id' => (int) $application->user_id,
                    'user_name' => $application->user_name,
                    'user_email' => $application->user_email,
                    'user_role' => $application->user_role,
                    'user_status' => $application->user_status,
                    'reason' => $application->reason,
                    'status' => $application->status,
                    'reviewed_by_user_id' => $application->reviewed_by_user_id
                        ? (int) $application->reviewed_by_user_id
                        : null,
                    'reviewed_at' => $application->reviewed_at,
                    'admin_note' => $application->admin_note,
                    'created_at' => $application->created_at,
                    'updated_at' => $application->updated_at,
                ];
            });

        $moderators = DB::table('users')
            ->where('role', 'moderator')
            ->select(
                'id',
                'name',
                'email',
                'avatar_url',
                'role',
                'status',
                'created_at',
                'updated_at'
            )
            ->orderBy('name')
            ->get()
            ->map(function ($moderator) {
                return [
                    'id' => (int) $moderator->id,
                    'name' => $moderator->name,
                    'email' => $moderator->email,
                    'avatar_url' => $moderator->avatar_url,
                    'role' => $moderator->role,
                    'status' => $moderator->status,
                    'created_at' => $moderator->created_at,
                    'updated_at' => $moderator->updated_at,
                ];
            });

        return response()->json([
            'stats' => [
                'pending_applications' => $pendingApplications->count(),
                'current_moderators' => $moderators->count(),
            ],
            'pending_applications' => $pendingApplications,
            'moderators' => $moderators,
        ]);
    }

    public function approve(Request $request, int $applicationId)
    {
        $validated = $request->validate([
            'admin_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $result = DB::transaction(function () use ($request, $applicationId, $validated) {
            $application = DB::table('moderator_applications')
                ->where('id', $applicationId)
                ->lockForUpdate()
                ->first();

            if (! $application) {
                abort(404, 'Moderator application not found.');
            }

            if ($application->status !== 'pending') {
                throw ValidationException::withMessages([
                    'application' => ['This application has already been reviewed.'],
                ]);
            }

            $targetUser = DB::table('users')
                ->where('id', $application->user_id)
                ->lockForUpdate()
                ->first();

            if (! $targetUser) {
                abort(404, 'Applicant user not found.');
            }

            if (in_array($targetUser->role, ['super_admin', 'admin'], true)) {
                throw ValidationException::withMessages([
                    'user' => ['Admin and super admin accounts do not need moderator approval.'],
                ]);
            }

            DB::table('users')
                ->where('id', $targetUser->id)
                ->update([
                    'role' => 'moderator',
                    'status' => 'active',
                    'muted_until' => null,
                    'suspended_until' => null,
                    'banned_at' => null,
                    'moderation_reason' => null,
                    'updated_at' => now(),
                ]);

            DB::table('moderator_applications')
                ->where('id', $applicationId)
                ->update([
                    'status' => 'approved',
                    'reviewed_by_user_id' => $request->user()->id,
                    'reviewed_at' => now(),
                    'admin_note' => $validated['admin_note'] ?? 'Approved as moderator.',
                    'updated_at' => now(),
                ]);

            $this->writeAuditLog(
                request: $request,
                action: 'approve_moderator_application',
                targetType: 'user',
                targetId: (int) $targetUser->id,
                description: "Approved moderator application for {$targetUser->email}.",
                metadata: [
                    'application_id' => $applicationId,
                    'admin_note' => $validated['admin_note'] ?? null,
                ]
            );

            return [
                'message' => 'Moderator application approved successfully.',
                'application_id' => $applicationId,
                'user_id' => (int) $targetUser->id,
            ];
        });

        return response()->json($result);
    }

    public function reject(Request $request, int $applicationId)
    {
        $validated = $request->validate([
            'admin_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $result = DB::transaction(function () use ($request, $applicationId, $validated) {
            $application = DB::table('moderator_applications')
                ->where('id', $applicationId)
                ->lockForUpdate()
                ->first();

            if (! $application) {
                abort(404, 'Moderator application not found.');
            }

            if ($application->status !== 'pending') {
                throw ValidationException::withMessages([
                    'application' => ['This application has already been reviewed.'],
                ]);
            }

            $targetUser = DB::table('users')
                ->where('id', $application->user_id)
                ->first();

            DB::table('moderator_applications')
                ->where('id', $applicationId)
                ->update([
                    'status' => 'rejected',
                    'reviewed_by_user_id' => $request->user()->id,
                    'reviewed_at' => now(),
                    'admin_note' => $validated['admin_note'] ?? 'Rejected by admin.',
                    'updated_at' => now(),
                ]);

            $this->writeAuditLog(
                request: $request,
                action: 'reject_moderator_application',
                targetType: 'user',
                targetId: (int) $application->user_id,
                description: "Rejected moderator application for user #{$application->user_id}.",
                metadata: [
                    'application_id' => $applicationId,
                    'user_email' => $targetUser->email ?? null,
                    'admin_note' => $validated['admin_note'] ?? null,
                ]
            );

            return [
                'message' => 'Moderator application rejected successfully.',
                'application_id' => $applicationId,
                'user_id' => (int) $application->user_id,
            ];
        });

        return response()->json($result);
    }

    public function removeModerator(Request $request, int $userId)
    {
        $targetUser = DB::table('users')
            ->where('id', $userId)
            ->first();

        if (! $targetUser) {
            abort(404, 'Moderator user not found.');
        }

        if ($targetUser->role !== 'moderator') {
            throw ValidationException::withMessages([
                'user' => ['This user is not a moderator.'],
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
            description: "Removed moderator role from {$targetUser->email}.",
            metadata: []
        );

        return response()->json([
            'message' => 'Moderator removed successfully.',
            'user_id' => $userId,
        ]);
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

        if (! DB::getSchemaBuilder()->hasTable('audit_logs')) {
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