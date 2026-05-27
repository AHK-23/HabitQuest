<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminDashboardController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $stats = [
            'total_users' => DB::table('users')->count(),
            'active_users' => DB::table('users')->where('status', 'active')->count(),
            'muted_users' => DB::table('users')->where('status', 'muted')->count(),
            'suspended_users' => DB::table('users')->where('status', 'suspended')->count(),
            'banned_users' => DB::table('users')->where('status', 'banned')->count(),

            'normal_users' => DB::table('users')->where('role', 'user')->count(),
            'moderators' => DB::table('users')->where('role', 'moderator')->count(),
            'admins' => DB::table('users')->where('role', 'admin')->count(),
            'super_admins' => DB::table('users')->where('role', 'super_admin')->count(),

            'pending_reports' => DB::table('reports')->where('status', 'pending')->count(),
            'reviewing_reports' => DB::table('reports')->where('status', 'reviewing')->count(),
            'resolved_reports' => DB::table('reports')->where('status', 'resolved')->count(),
            'rejected_reports' => DB::table('reports')->where('status', 'rejected')->count(),

            'pending_partner_requests' => DB::table('partnership_requests')->where('status', 'pending')->count(),
            'approved_partner_requests' => DB::table('partnership_requests')->where('status', 'approved')->count(),
            'active_partners' => DB::table('partners')->where('status', 'active')->count(),

            'active_billboards' => DB::table('billboard_images')->where('status', 'active')->count(),
            'inactive_billboards' => DB::table('billboard_images')->where('status', 'inactive')->count(),
        ];

        $recentReports = DB::table('reports')
            ->join('users as reporters', 'reports.reporter_id', '=', 'reporters.id')
            ->select(
                'reports.id',
                'reports.reportable_type',
                'reports.reportable_id',
                'reports.reason',
                'reports.status',
                'reports.created_at',
                'reporters.name as reporter_name',
                'reporters.email as reporter_email'
            )
            ->orderByDesc('reports.created_at')
            ->limit(5)
            ->get()
            ->map(function ($report) {
                return [
                    'id' => (int) $report->id,
                    'reportable_type' => $report->reportable_type,
                    'reportable_id' => (int) $report->reportable_id,
                    'reason' => $report->reason,
                    'status' => $report->status,
                    'created_at' => $report->created_at,
                    'reporter_name' => $report->reporter_name,
                    'reporter_email' => $report->reporter_email,
                ];
            });

        $recentPartnerRequests = DB::table('partnership_requests')
            ->select(
                'id',
                'company_name',
                'contact_name',
                'email',
                'partner_type',
                'status',
                'created_at'
            )
            ->orderByDesc('created_at')
            ->limit(5)
            ->get()
            ->map(function ($request) {
                return [
                    'id' => (int) $request->id,
                    'company_name' => $request->company_name,
                    'contact_name' => $request->contact_name,
                    'email' => $request->email,
                    'partner_type' => $request->partner_type,
                    'status' => $request->status,
                    'created_at' => $request->created_at,
                ];
            });

        $recentBillboards = DB::table('billboard_images')
            ->select(
                'id',
                'title',
                'subtitle',
                'status',
                'display_order',
                'starts_at',
                'ends_at',
                'created_at'
            )
            ->orderBy('display_order')
            ->orderByDesc('created_at')
            ->limit(5)
            ->get()
            ->map(function ($billboard) {
                return [
                    'id' => (int) $billboard->id,
                    'title' => $billboard->title,
                    'subtitle' => $billboard->subtitle,
                    'status' => $billboard->status,
                    'display_order' => (int) $billboard->display_order,
                    'starts_at' => $billboard->starts_at,
                    'ends_at' => $billboard->ends_at,
                    'created_at' => $billboard->created_at,
                ];
            });

        $auditLogs = [];

        if ($user->role === 'super_admin') {
            $auditLogs = DB::table('audit_logs')
                ->leftJoin('users as actors', 'audit_logs.actor_id', '=', 'actors.id')
                ->select(
                    'audit_logs.id',
                    'audit_logs.actor_id',
                    'actors.name as actor_name',
                    'actors.email as actor_email',
                    'audit_logs.actor_role',
                    'audit_logs.action',
                    'audit_logs.target_type',
                    'audit_logs.target_id',
                    'audit_logs.description',
                    'audit_logs.created_at'
                )
                ->orderByDesc('audit_logs.created_at')
                ->limit(10)
                ->get()
                ->map(function ($log) {
                    return [
                        'id' => (int) $log->id,
                        'actor_id' => (int) $log->actor_id,
                        'actor_name' => $log->actor_name,
                        'actor_email' => $log->actor_email,
                        'actor_role' => $log->actor_role,
                        'action' => $log->action,
                        'target_type' => $log->target_type,
                        'target_id' => $log->target_id ? (int) $log->target_id : null,
                        'description' => $log->description,
                        'created_at' => $log->created_at,
                    ];
                });
        }

        return response()->json([
            'stats' => $stats,
            'recent_reports' => $recentReports,
            'recent_partner_requests' => $recentPartnerRequests,
            'recent_billboards' => $recentBillboards,
            'audit_logs' => $auditLogs,
            'can_view_audit_logs' => $user->role === 'super_admin',
        ]);
    }
}