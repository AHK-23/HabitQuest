<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AdminBanAppealController extends Controller
{
    public function index(Request $request)
    {
        $status = $request->query('status');

        $appeals = DB::table('ban_appeals')
            ->join('users', 'ban_appeals.user_id', '=', 'users.id')
            ->leftJoin('users as reviewers', 'ban_appeals.reviewed_by', '=', 'reviewers.id')
            ->when($status, function ($query) use ($status) {
                $query->where('ban_appeals.status', $status);
            })
            ->select(
                'ban_appeals.id',
                'ban_appeals.user_id',
                'ban_appeals.email',
                'ban_appeals.appeal_reason',
                'ban_appeals.status',
                'ban_appeals.reviewed_by',
                'reviewers.name as reviewed_by_name',
                'ban_appeals.reviewed_at',
                'ban_appeals.admin_note',
                'ban_appeals.created_at',
                'ban_appeals.updated_at',
                'users.name as user_name',
                'users.status as user_status',
                'users.suspended_until',
                'users.banned_at',
                'users.moderation_reason'
            )
            ->orderByRaw("FIELD(ban_appeals.status, 'pending', 'rejected', 'accepted')")
            ->orderByDesc('ban_appeals.created_at')
            ->get()
            ->map(function ($appeal) {
                return [
                    'id' => (int) $appeal->id,
                    'user_id' => (int) $appeal->user_id,
                    'user_name' => $appeal->user_name,
                    'email' => $appeal->email,
                    'appeal_reason' => $appeal->appeal_reason,
                    'status' => $appeal->status,
                    'reviewed_by' => $appeal->reviewed_by ? (int) $appeal->reviewed_by : null,
                    'reviewed_by_name' => $appeal->reviewed_by_name,
                    'reviewed_at' => $appeal->reviewed_at,
                    'admin_note' => $appeal->admin_note,
                    'created_at' => $appeal->created_at,
                    'updated_at' => $appeal->updated_at,
                    'user_status' => $appeal->user_status,
                    'suspended_until' => $appeal->suspended_until,
                    'banned_at' => $appeal->banned_at,
                    'moderation_reason' => $appeal->moderation_reason,
                ];
            });

        $stats = [
            'pending' => DB::table('ban_appeals')->where('status', 'pending')->count(),
            'accepted' => DB::table('ban_appeals')->where('status', 'accepted')->count(),
            'rejected' => DB::table('ban_appeals')->where('status', 'rejected')->count(),
            'total' => DB::table('ban_appeals')->count(),
        ];

        return response()->json([
            'stats' => $stats,
            'appeals' => $appeals,
        ]);
    }

    public function accept(Request $request, int $appealId)
    {
        $validated = $request->validate([
            'admin_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $appeal = $this->getPendingAppeal($appealId);

        DB::transaction(function () use ($request, $validated, $appeal, $appealId) {
            DB::table('users')
                ->where('id', $appeal->user_id)
                ->update([
                    'status' => 'active',
                    'muted_until' => null,
                    'suspended_until' => null,
                    'banned_at' => null,
                    'moderation_reason' => null,
                    'updated_at' => now(),
                ]);

            DB::table('ban_appeals')
                ->where('id', $appealId)
                ->update([
                    'status' => 'accepted',
                    'reviewed_by' => $request->user()->id,
                    'reviewed_at' => now(),
                    'admin_note' => $validated['admin_note'] ?? 'Appeal accepted. User account restored.',
                    'updated_at' => now(),
                ]);

            $this->writeAuditLog(
                $request,
                'accept_ban_appeal',
                'ban_appeal',
                $appealId,
                "Accepted appeal #{$appealId} and restored user {$appeal->email}.",
                [
                    'user_id' => (int) $appeal->user_id,
                    'email' => $appeal->email,
                    'admin_note' => $validated['admin_note'] ?? null,
                ]
            );
        });

        return response()->json([
            'message' => 'Appeal accepted. User has been restored.',
            'appeal_id' => $appealId,
            'user_id' => (int) $appeal->user_id,
        ]);
    }

    public function reject(Request $request, int $appealId)
    {
        $validated = $request->validate([
            'admin_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $appeal = $this->getPendingAppeal($appealId);

        DB::table('ban_appeals')
            ->where('id', $appealId)
            ->update([
                'status' => 'rejected',
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
                'admin_note' => $validated['admin_note'] ?? 'Appeal rejected.',
                'updated_at' => now(),
            ]);

        $this->writeAuditLog(
            $request,
            'reject_ban_appeal',
            'ban_appeal',
            $appealId,
            "Rejected appeal #{$appealId} from user {$appeal->email}.",
            [
                'user_id' => (int) $appeal->user_id,
                'email' => $appeal->email,
                'admin_note' => $validated['admin_note'] ?? null,
            ]
        );

        return response()->json([
            'message' => 'Appeal rejected. User can submit another appeal.',
            'appeal_id' => $appealId,
            'user_id' => (int) $appeal->user_id,
        ]);
    }

    private function getPendingAppeal(int $appealId): object
    {
        $appeal = DB::table('ban_appeals')
            ->join('users', 'ban_appeals.user_id', '=', 'users.id')
            ->where('ban_appeals.id', $appealId)
            ->select(
                'ban_appeals.*',
                'users.email',
                'users.status as user_status'
            )
            ->first();

        if (! $appeal) {
            abort(404, 'Appeal not found.');
        }

        if ($appeal->status !== 'pending') {
            throw ValidationException::withMessages([
                'appeal' => ['This appeal has already been reviewed.'],
            ]);
        }

        return $appeal;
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