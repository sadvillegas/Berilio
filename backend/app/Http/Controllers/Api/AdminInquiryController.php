<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\InquiryStatusRequest;
use App\Http\Resources\InquiryResource;
use App\Models\Inquiry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminInquiryController extends Controller
{
    /**
     * List all inquiries (admin only, paginated).
     */
    public function index(Request $request): JsonResponse
    {
        $query = Inquiry::latest();

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by date range
        if ($request->has('from')) {
            $query->whereDate('created_at', '>=', $request->from);
        }
        if ($request->has('to')) {
            $query->whereDate('created_at', '<=', $request->to);
        }

        $perPage = $request->get('per_page', 20);
        $inquiries = $query->paginate($perPage);

        return response()->json([
            'data' => InquiryResource::collection($inquiries)->resolve(),
            'meta' => [
                'current_page' => $inquiries->currentPage(),
                'last_page' => $inquiries->lastPage(),
                'per_page' => $inquiries->perPage(),
                'total' => $inquiries->total(),
            ],
        ]);
    }

    /**
     * Get a specific inquiry (admin only).
     */
    public function show(int $id): JsonResponse
    {
        try {
            $inquiry = Inquiry::findOrFail($id);

            return response()->json([
                'data' => new InquiryResource($inquiry),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Inquiry not found',
                'message' => $e->getMessage(),
            ], 404);
        }
    }

    /**
     * Update inquiry status (admin only).
     */
    public function updateStatus(InquiryStatusRequest $request, int $id): JsonResponse
    {
        $validated = $request->validated();

        try {
            $inquiry = Inquiry::findOrFail($id);
            $inquiry->update(['status' => $validated['status']]);

            return response()->json([
                'data' => [
                    'id' => $inquiry->id,
                    'status' => $inquiry->status,
                ],
                'message' => 'Inquiry status updated successfully',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to update inquiry status',
                'message' => $e->getMessage(),
            ], 500);
        }
    }
}
