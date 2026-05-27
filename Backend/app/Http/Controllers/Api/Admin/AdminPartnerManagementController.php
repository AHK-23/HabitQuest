<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminPartnerManagementController extends Controller
{
    public function index(Request $request)
    {
        $requests = DB::table('partnership_requests')
            ->leftJoin('users as reviewers', 'partnership_requests.reviewed_by', '=', 'reviewers.id')
            ->select(
                'partnership_requests.id',
                'partnership_requests.company_name',
                'partnership_requests.contact_name',
                'partnership_requests.email',
                'partnership_requests.phone',
                'partnership_requests.website_url',
                'partnership_requests.partner_type',
                'partnership_requests.message',
                'partnership_requests.status',
                'partnership_requests.reviewed_by',
                'reviewers.name as reviewed_by_name',
                'partnership_requests.reviewed_at',
                'partnership_requests.admin_note',
                'partnership_requests.created_at',
                'partnership_requests.updated_at'
            )
            ->orderByRaw("FIELD(partnership_requests.status, 'pending', 'contacted', 'approved', 'rejected')")
            ->orderByDesc('partnership_requests.created_at')
            ->get()
            ->map(function ($request) {
                return [
                    'id' => (int) $request->id,
                    'company_name' => $request->company_name,
                    'contact_name' => $request->contact_name,
                    'email' => $request->email,
                    'phone' => $request->phone,
                    'website_url' => $request->website_url,
                    'partner_type' => $request->partner_type,
                    'message' => $request->message,
                    'status' => $request->status,
                    'reviewed_by' => $request->reviewed_by ? (int) $request->reviewed_by : null,
                    'reviewed_by_name' => $request->reviewed_by_name,
                    'reviewed_at' => $request->reviewed_at,
                    'admin_note' => $request->admin_note,
                    'created_at' => $request->created_at,
                    'updated_at' => $request->updated_at,
                ];
            });

        $partners = DB::table('partners')
            ->select(
                'id',
                'name',
                'partner_type',
                'email',
                'phone',
                'website_url',
                'logo_url',
                'description',
                'status',
                'created_at',
                'updated_at'
            )
            ->orderByDesc('created_at')
            ->get()
            ->map(function ($partner) {
                return [
                    'id' => (int) $partner->id,
                    'name' => $partner->name,
                    'partner_type' => $partner->partner_type,
                    'email' => $partner->email,
                    'phone' => $partner->phone,
                    'website_url' => $partner->website_url,
                    'logo_url' => $partner->logo_url,
                    'description' => $partner->description,
                    'status' => $partner->status,
                    'created_at' => $partner->created_at,
                    'updated_at' => $partner->updated_at,
                ];
            });

        $stats = [
            'pending_requests' => DB::table('partnership_requests')->where('status', 'pending')->count(),
            'total_requests' => DB::table('partnership_requests')->count(),
            'active_partners' => DB::table('partners')->where('status', 'active')->count(),
            'total_partners' => DB::table('partners')->count(),
        ];

        return response()->json([
            'stats' => $stats,
            'requests' => $requests,
            'partners' => $partners,
        ]);
    }
    public function destroyPartner(Request $request, int $partnerId)
{
    $partner = DB::table('partners')
        ->where('id', $partnerId)
        ->first();

    if (! $partner) {
        abort(404, 'Partner not found.');
    }

    DB::table('partners')
        ->where('id', $partnerId)
        ->delete();

    return response()->json([
        'message' => 'Partner removed successfully.',
        'partner_id' => $partnerId,
    ]);
}
}