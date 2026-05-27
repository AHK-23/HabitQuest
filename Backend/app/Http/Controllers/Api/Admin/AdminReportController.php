<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AdminReportController extends Controller
{
    public function index(Request $request)
    {
        $status = $request->query('status');
        $type = $request->query('type');

        $reports = DB::table('reports')
            ->join('users as reporters', 'reports.reporter_id', '=', 'reporters.id')
            ->leftJoin('users as reviewers', 'reports.reviewed_by', '=', 'reviewers.id')
            ->when($status, function ($query) use ($status) {
                $query->where('reports.status', $status);
            })
            ->when($type, function ($query) use ($type) {
                $query->where('reports.reportable_type', $type);
            })
            ->select(
                'reports.id',
                'reports.reporter_id',
                'reporters.name as reporter_name',
                'reporters.email as reporter_email',
                'reports.reportable_type',
                'reports.reportable_id',
                'reports.reason',
                'reports.details',
                'reports.status',
                'reports.reviewed_by',
                'reviewers.name as reviewed_by_name',
                'reports.reviewed_at',
                'reports.admin_note',
                'reports.created_at',
                'reports.updated_at'
            )
            ->orderByDesc('reports.created_at')
            ->get()
            ->map(function ($report) {
                return [
                    'id' => (int) $report->id,
                    'reporter_id' => (int) $report->reporter_id,
                    'reporter_name' => $report->reporter_name,
                    'reporter_email' => $report->reporter_email,
                    'reportable_type' => $report->reportable_type,
                    'reportable_id' => (int) $report->reportable_id,
                    'reason' => $report->reason,
                    'details' => $report->details,
                    'status' => $report->status,
                    'reviewed_by' => $report->reviewed_by ? (int) $report->reviewed_by : null,
                    'reviewed_by_name' => $report->reviewed_by_name,
                    'reviewed_at' => $report->reviewed_at,
                    'admin_note' => $report->admin_note,
                    'created_at' => $report->created_at,
                    'updated_at' => $report->updated_at,
                    'reported_content' => $this->getReportedContent(
                        $report->reportable_type,
                        (int) $report->reportable_id
                    ),
                ];
            });

        $stats = [
            'pending' => DB::table('reports')->where('status', 'pending')->count(),
            'reviewing' => DB::table('reports')->where('status', 'reviewing')->count(),
            'resolved' => DB::table('reports')->where('status', 'resolved')->count(),
            'rejected' => DB::table('reports')->where('status', 'rejected')->count(),
            'total' => DB::table('reports')->count(),
        ];

        return response()->json([
            'stats' => $stats,
            'reports' => $reports,
        ]);
    }

    public function resolve(Request $request, int $reportId)
    {
        $validated = $request->validate([
            'admin_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $report = $this->getReport($reportId);

        DB::table('reports')
            ->where('id', $reportId)
            ->update([
                'status' => 'resolved',
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
                'admin_note' => $validated['admin_note'] ?? 'Resolved by moderator.',
                'updated_at' => now(),
            ]);

        $this->writeAuditLog(
            request: $request,
            action: 'resolve_report',
            targetType: 'report',
            targetId: $reportId,
            description: "Resolved report #{$reportId}.",
            metadata: [
                'reportable_type' => $report->reportable_type,
                'reportable_id' => (int) $report->reportable_id,
                'admin_note' => $validated['admin_note'] ?? null,
            ]
        );

        return response()->json([
            'message' => 'Report resolved successfully.',
            'report_id' => $reportId,
        ]);
    }

    public function reject(Request $request, int $reportId)
    {
        $validated = $request->validate([
            'admin_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $report = $this->getReport($reportId);

        DB::table('reports')
            ->where('id', $reportId)
            ->update([
                'status' => 'rejected',
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
                'admin_note' => $validated['admin_note'] ?? 'Rejected by moderator.',
                'updated_at' => now(),
            ]);

        $this->writeAuditLog(
            request: $request,
            action: 'reject_report',
            targetType: 'report',
            targetId: $reportId,
            description: "Rejected report #{$reportId}.",
            metadata: [
                'reportable_type' => $report->reportable_type,
                'reportable_id' => (int) $report->reportable_id,
                'admin_note' => $validated['admin_note'] ?? null,
            ]
        );

        return response()->json([
            'message' => 'Report rejected successfully.',
            'report_id' => $reportId,
        ]);
    }

    public function removeContent(Request $request, int $reportId)
    {
        $validated = $request->validate([
            'admin_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $report = $this->getReport($reportId);

        $this->hideReportedContent(
            $report->reportable_type,
            (int) $report->reportable_id
        );

        DB::table('reports')
            ->where('id', $reportId)
            ->update([
                'status' => 'resolved',
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
                'admin_note' => $validated['admin_note'] ?? 'Content removed by moderator.',
                'updated_at' => now(),
            ]);

        $this->writeAuditLog(
            request: $request,
            action: 'remove_reported_content',
            targetType: $report->reportable_type,
            targetId: (int) $report->reportable_id,
            description: "Removed reported {$report->reportable_type} #{$report->reportable_id}.",
            metadata: [
                'report_id' => $reportId,
                'admin_note' => $validated['admin_note'] ?? null,
            ]
        );

        return response()->json([
            'message' => 'Reported content removed successfully.',
            'report_id' => $reportId,
        ]);
    }

    public function muteReportedUser(Request $request, int $reportId)
    {
        $validated = $request->validate([
            'duration_days' => ['required', 'integer', 'min:1', 'max:7'],
            'reason' => ['nullable', 'string', 'max:255'],
            'admin_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $report = $this->getReport($reportId);
        $targetUser = $this->getReportedUser($report);

        $this->protectStaffTarget($request->user(), $targetUser);

        $mutedUntil = now()->addDays((int) $validated['duration_days']);

        DB::table('users')
            ->where('id', $targetUser->id)
            ->update([
                'status' => 'muted',
                'muted_until' => $mutedUntil,
                'suspended_until' => null,
                'banned_at' => null,
                'moderation_reason' => $validated['reason'] ?? 'Muted from report management.',
                'updated_at' => now(),
            ]);

        DB::table('reports')
            ->where('id', $reportId)
            ->update([
                'status' => 'resolved',
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
                'admin_note' => $validated['admin_note'] ?? 'Reported user muted.',
                'updated_at' => now(),
            ]);

        $this->writeAuditLog(
            request: $request,
            action: 'mute_reported_user',
            targetType: 'user',
            targetId: (int) $targetUser->id,
            description: "Muted reported user {$targetUser->email} for {$validated['duration_days']} day(s).",
            metadata: [
                'report_id' => $reportId,
                'duration_days' => (int) $validated['duration_days'],
                'muted_until' => $mutedUntil->toDateTimeString(),
                'reason' => $validated['reason'] ?? null,
            ]
        );

        return response()->json([
            'message' => 'Reported user muted successfully.',
            'report_id' => $reportId,
            'user_id' => (int) $targetUser->id,
            'muted_until' => $mutedUntil->toDateTimeString(),
        ]);
    }

    public function suspendReportedUser(Request $request, int $reportId)
    {
        $validated = $request->validate([
            'duration_days' => ['required', 'integer', 'min:1', 'max:31'],
            'reason' => ['nullable', 'string', 'max:255'],
            'admin_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $report = $this->getReport($reportId);
        $targetUser = $this->getReportedUser($report);

        $this->protectStaffTarget($request->user(), $targetUser);

        $suspendedUntil = now()->addDays((int) $validated['duration_days']);

        DB::table('users')
            ->where('id', $targetUser->id)
            ->update([
                'status' => 'suspended',
                'muted_until' => null,
                'suspended_until' => $suspendedUntil,
                'banned_at' => null,
                'moderation_reason' => $validated['reason'] ?? 'Suspended from report management.',
                'updated_at' => now(),
            ]);

        DB::table('reports')
            ->where('id', $reportId)
            ->update([
                'status' => 'resolved',
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
                'admin_note' => $validated['admin_note'] ?? 'Reported user suspended.',
                'updated_at' => now(),
            ]);

        $this->writeAuditLog(
            request: $request,
            action: 'suspend_reported_user',
            targetType: 'user',
            targetId: (int) $targetUser->id,
            description: "Suspended reported user {$targetUser->email} for {$validated['duration_days']} day(s).",
            metadata: [
                'report_id' => $reportId,
                'duration_days' => (int) $validated['duration_days'],
                'suspended_until' => $suspendedUntil->toDateTimeString(),
                'reason' => $validated['reason'] ?? null,
            ]
        );

        return response()->json([
            'message' => 'Reported user suspended successfully.',
            'report_id' => $reportId,
            'user_id' => (int) $targetUser->id,
            'suspended_until' => $suspendedUntil->toDateTimeString(),
        ]);
    }

    public function banReportedUser(Request $request, int $reportId)
    {
        $validated = $request->validate([
            'reason' => ['nullable', 'string', 'max:255'],
            'admin_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $report = $this->getReport($reportId);
        $targetUser = $this->getReportedUser($report);

        $this->protectStaffTarget($request->user(), $targetUser);

        DB::table('users')
            ->where('id', $targetUser->id)
            ->update([
                'status' => 'banned',
                'muted_until' => null,
                'suspended_until' => null,
                'banned_at' => now(),
                'moderation_reason' => $validated['reason'] ?? 'Banned from report management.',
                'updated_at' => now(),
            ]);

        DB::table('reports')
            ->where('id', $reportId)
            ->update([
                'status' => 'resolved',
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
                'admin_note' => $validated['admin_note'] ?? 'Reported user banned.',
                'updated_at' => now(),
            ]);

        $this->writeAuditLog(
            request: $request,
            action: 'ban_reported_user',
            targetType: 'user',
            targetId: (int) $targetUser->id,
            description: "Banned reported user {$targetUser->email}.",
            metadata: [
                'report_id' => $reportId,
                'reason' => $validated['reason'] ?? null,
            ]
        );

        return response()->json([
            'message' => 'Reported user banned successfully.',
            'report_id' => $reportId,
            'user_id' => (int) $targetUser->id,
        ]);
    }

    private function getReport(int $reportId): object
    {
        $report = DB::table('reports')->where('id', $reportId)->first();

        if (! $report) {
            abort(404, 'Report not found.');
        }

        return $report;
    }

    private function getReportedUser(object $report): object
    {
        if ($report->reportable_type === 'user') {
            $user = DB::table('users')
                ->where('id', $report->reportable_id)
                ->first();

            if (! $user) {
                abort(404, 'Reported user not found.');
            }

            return $user;
        }

        $ownerId = match ($report->reportable_type) {
            'post' => DB::table('posts')
                ->where('id', $report->reportable_id)
                ->value('user_id'),

            'comment' => DB::table('post_comments')
                ->where('id', $report->reportable_id)
                ->value('user_id'),

            'forum_thread' => DB::table('forum_threads')
                ->where('id', $report->reportable_id)
                ->value('user_id'),

            'forum_reply' => DB::table('forum_replies')
                ->where('id', $report->reportable_id)
                ->value('user_id'),

            'challenge' => DB::table('challenges')
                ->where('id', $report->reportable_id)
                ->value('creator_id'),

            default => null,
        };

        if (! $ownerId) {
            abort(404, 'Reported content owner not found.');
        }

        $user = DB::table('users')->where('id', $ownerId)->first();

        if (! $user) {
            abort(404, 'Reported user not found.');
        }

        return $user;
    }

    private function hideReportedContent(string $type, int $id): void
    {
        match ($type) {
            'post' => DB::table('posts')
                ->where('id', $id)
                ->update([
                    'status' => 'hidden',
                    'updated_at' => now(),
                ]),

            'comment' => DB::table('post_comments')
                ->where('id', $id)
                ->update([
                    'status' => 'hidden',
                    'updated_at' => now(),
                ]),

            'forum_thread' => DB::table('forum_threads')
                ->where('id', $id)
                ->update([
                    'status' => 'hidden',
                    'updated_at' => now(),
                ]),

            'forum_reply' => DB::table('forum_replies')
                ->where('id', $id)
                ->update([
                    'status' => 'hidden',
                    'updated_at' => now(),
                ]),

            'challenge' => DB::table('challenges')
                ->where('id', $id)
                ->update([
                    'status' => 'cancelled',
                    'updated_at' => now(),
                ]),

            'user' => null,

            default => throw ValidationException::withMessages([
                'reportable_type' => ['Unsupported reported content type.'],
            ]),
        };
    }

    private function getReportedContent(string $type, int $id): ?array
    {
        $content = match ($type) {
            'post' => DB::table('posts')
                ->where('id', $id)
                ->select('id', 'user_id', 'title', 'body', 'status', 'created_at')
                ->first(),

            'comment' => DB::table('post_comments')
                ->where('id', $id)
                ->select('id', 'user_id', 'body', 'status', 'created_at')
                ->first(),

            'forum_thread' => DB::table('forum_threads')
                ->where('id', $id)
                ->select('id', 'user_id', 'title', 'body', 'status', 'created_at')
                ->first(),

            'forum_reply' => DB::table('forum_replies')
                ->where('id', $id)
                ->select('id', 'user_id', 'body', 'status', 'created_at')
                ->first(),

            'challenge' => DB::table('challenges')
                ->where('id', $id)
                ->select('id', 'creator_id', 'title', 'description', 'status', 'created_at')
                ->first(),

            'user' => DB::table('users')
                ->where('id', $id)
                ->select('id', 'name', 'email', 'role', 'status', 'created_at')
                ->first(),

            default => null,
        };

        return $content ? (array) $content : null;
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