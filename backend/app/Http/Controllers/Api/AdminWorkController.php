<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\WorkItemRequest;
use App\Http\Requests\Admin\WorkOrderRequest;
use App\Http\Resources\WorkResource;
use App\Models\Work;
use App\Services\ContentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class AdminWorkController extends Controller
{
    public function __construct(
        private ContentService $contentService
    ) {}

    /**
     * Create a new work item (admin only).
     */
    public function store(WorkItemRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $order = $validated['order'] ?? ((Work::max('order') ?? -1) + 1);

        $work = Work::create([
            'title' => $validated['title'],
            'category' => $validated['category'],
            'description' => $validated['description'] ?? '',
            'image_url' => $validated['image'],
            'order' => $order,
        ]);

        $this->contentService->clearContentCache();

        return response()->json([
            'data' => new WorkResource($work),
            'message' => 'Work item created successfully',
        ], 201);
    }

    /**
     * Update a work item (admin only).
     */
    public function update(WorkItemRequest $request, int $id): JsonResponse
    {
        $work = Work::findOrFail($id);

        $validated = $request->validated();

        $work->update([
            'title' => $validated['title'] ?? $work->title,
            'category' => $validated['category'] ?? $work->category,
            'description' => array_key_exists('description', $validated) ? ($validated['description'] ?? '') : $work->description,
            'image_url' => $validated['image'] ?? $work->image_url,
            'order' => $validated['order'] ?? $work->order,
        ]);

        $this->contentService->clearContentCache();

        return response()->json([
            'data' => new WorkResource($work->fresh()),
            'message' => 'Work item updated successfully',
        ]);
    }

    /**
     * Delete a work item (admin only).
     */
    public function destroy(int $id): JsonResponse
    {
        $work = Work::findOrFail($id);
        $work->delete();

        $this->contentService->clearContentCache();

        return response()->json([
            'message' => 'Work item deleted successfully',
        ]);
    }

    /**
     * Update ordering for work items (admin only).
     */
    public function updateOrder(WorkOrderRequest $request): JsonResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($validated) {
            foreach ($validated['order'] as $index => $id) {
                Work::where('id', $id)->update(['order' => $index]);
            }
        });

        $this->contentService->clearContentCache();

        return response()->json([
            'message' => 'Work order updated successfully',
        ]);
    }

}
