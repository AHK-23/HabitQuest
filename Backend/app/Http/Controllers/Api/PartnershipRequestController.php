<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PartnershipRequestController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'company_name' => ['required', 'string', 'max:150'],
            'contact_name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'website_url' => ['nullable', 'url', 'max:500'],
            'partner_type' => ['required', 'string', 'in:gym,course,company,other'],
            'message' => ['required', 'string', 'max:2000'],
        ]);

        $requestId = DB::table('partnership_requests')->insertGetId([
            'company_name' => $validated['company_name'],
            'contact_name' => $validated['contact_name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'website_url' => $validated['website_url'] ?? null,
            'partner_type' => $validated['partner_type'],
            'message' => $validated['message'],
            'status' => 'pending',
            'reviewed_by' => null,
            'reviewed_at' => null,
            'admin_note' => null,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json([
            'message' => 'Partner request submitted successfully. HabitQuest team will contact you later.',
            'request_id' => $requestId,
        ], 201);
    }
}