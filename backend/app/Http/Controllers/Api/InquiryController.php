<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Inquiry\InquiryStoreRequest;
use App\Jobs\ProcessInquiryJob;
use App\Models\Inquiry;
use Illuminate\Http\JsonResponse;

class InquiryController extends Controller
{
    /**
     * Submit a new inquiry (public endpoint).
     */
    public function store(InquiryStoreRequest $request): JsonResponse
    {
        $validated = $request->validated();

        try {
            $inquiry = Inquiry::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'company' => $validated['company'] ?? null,
                'phone' => $validated['phone'] ?? null,
                'interest_type' => $validated['interest'],
                'project_type' => $validated['eventType'] ?? null,
                'event_date' => isset($validated['date']) ? $validated['date'] : null,
                'budget' => $validated['budget'] ?? null,
                'message' => $validated['message'],
                'source' => $validated['source'],
                'status' => 'new',
                'metadata' => [
                    'details' => $validated['details'] ?? null,
                ],
            ]);

            // Dispatch job for email notification (async)
            ProcessInquiryJob::dispatch($inquiry);

            return response()->json([
                'data' => [
                    'id' => $inquiry->id,
                    'status' => $inquiry->status,
                ],
                'message' => 'Inquiry submitted successfully',
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to submit inquiry',
                'message' => $e->getMessage(),
            ], 500);
        }
    }
}
