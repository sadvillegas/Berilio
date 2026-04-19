<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AboutProfileRequest;
use App\Http\Requests\Admin\AboutStoryRequest;
use App\Http\Requests\Admin\AboutValueOrderRequest;
use App\Http\Requests\Admin\AboutValueRequest;
use App\Http\Requests\Admin\PartnerOrderRequest;
use App\Http\Requests\Admin\PartnerRequest;
use App\Http\Requests\Admin\TeamMemberRequest;
use App\Http\Requests\Admin\TeamOrderRequest;
use App\Http\Resources\AboutProfileResource;
use App\Http\Resources\AboutStoryResource;
use App\Http\Resources\AboutValueResource;
use App\Http\Resources\PartnerResource;
use App\Http\Resources\TeamMemberResource;
use App\Models\AboutProfile;
use App\Models\AboutStory;
use App\Models\AboutValue;
use App\Models\Partner;
use App\Models\TeamMember;
use App\Services\ContentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class AdminAboutController extends Controller
{
    public function __construct(
        private ContentService $contentService
    ) {}

    /**
     * Update about profile content (admin only).
     */
    public function updateProfile(AboutProfileRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $profile = AboutProfile::first();

        if (!$profile) {
            $profile = AboutProfile::create([
                'headline' => $validated['headline'] ?? '',
                'subheading' => $validated['subheading'] ?? '',
                'image_url' => $validated['image'] ?? '',
            ]);
        } else {
            $profile->update([
                'headline' => $validated['headline'] ?? $profile->headline,
                'subheading' => $validated['subheading'] ?? $profile->subheading,
                'image_url' => $validated['image'] ?? $profile->image_url,
            ]);
        }

        $this->contentService->clearContentCache();

        return response()->json([
            'data' => new AboutProfileResource($profile->fresh()),
            'message' => 'About profile updated successfully',
        ]);
    }

    /**
     * Update about story content (admin only).
     */
    public function updateStory(AboutStoryRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $story = AboutStory::first();

        if (!$story) {
            $story = AboutStory::create([
                'title' => $validated['title'] ?? '',
                'body' => $validated['body'] ?? '',
                'image_primary_url' => $validated['imagePrimary'] ?? '',
                'image_secondary_url' => $validated['imageSecondary'] ?? '',
            ]);
        } else {
            $story->update([
                'title' => $validated['title'] ?? $story->title,
                'body' => $validated['body'] ?? $story->body,
                'image_primary_url' => $validated['imagePrimary'] ?? $story->image_primary_url,
                'image_secondary_url' => $validated['imageSecondary'] ?? $story->image_secondary_url,
            ]);
        }

        $this->contentService->clearContentCache();

        return response()->json([
            'data' => new AboutStoryResource($story->fresh()),
            'message' => 'About story updated successfully',
        ]);
    }

    /**
     * Create a new about value (admin only).
     */
    public function storeValue(AboutValueRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $order = $validated['order'] ?? ((AboutValue::max('order') ?? -1) + 1);

        $value = AboutValue::create([
            'title' => $validated['title'],
            'description' => $validated['description'],
            'icon_name' => $validated['iconName'],
            'number' => $validated['number'],
            'order' => $order,
        ]);

        $this->contentService->clearContentCache();

        return response()->json([
            'data' => new AboutValueResource($value),
            'message' => 'Value created successfully',
        ], 201);
    }

    /**
     * Update an about value (admin only).
     */
    public function updateValue(AboutValueRequest $request, $id): JsonResponse
    {
        $value = AboutValue::findOrFail((int) $id);

        $validated = $request->validated();

        $value->update([
            'title' => $validated['title'] ?? $value->title,
            'description' => $validated['description'] ?? $value->description,
            'icon_name' => $validated['iconName'] ?? $value->icon_name,
            'number' => $validated['number'] ?? $value->number,
            'order' => $validated['order'] ?? $value->order,
        ]);

        $this->contentService->clearContentCache();

        return response()->json([
            'data' => new AboutValueResource($value->fresh()),
            'message' => 'Value updated successfully',
        ]);
    }

    /**
     * Delete an about value (admin only).
     */
    public function destroyValue(int $id): JsonResponse
    {
        $value = AboutValue::findOrFail($id);
        $value->delete();

        $this->contentService->clearContentCache();

        return response()->json([
            'message' => 'Value deleted successfully',
        ]);
    }

    /**
     * Update ordering for about values (admin only).
     */
    public function updateValuesOrder(AboutValueOrderRequest $request): JsonResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($validated) {
            foreach ($validated['order'] as $index => $id) {
                AboutValue::where('id', $id)->update(['order' => $index]);
            }
        });

        $this->contentService->clearContentCache();

        return response()->json([
            'message' => 'Values order updated successfully',
        ]);
    }

    /**
     * Create a new team member (admin only).
     */
    public function storeTeamMember(TeamMemberRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $order = $validated['order'] ?? ((TeamMember::max('order') ?? -1) + 1);

        $member = TeamMember::create([
            'name' => $validated['name'],
            'role' => $validated['role'],
            'background' => $validated['background'],
            'bio' => $validated['bio'],
            'image_url' => $validated['image'],
            'order' => $order,
        ]);

        $this->contentService->clearContentCache();

        return response()->json([
            'data' => new TeamMemberResource($member),
            'message' => 'Team member created successfully',
        ], 201);
    }

    /**
     * Update a team member (admin only).
     */
    public function updateTeamMember(TeamMemberRequest $request, $id): JsonResponse
    {
        $member = TeamMember::findOrFail((int) $id);

        $validated = $request->validated();

        $member->update([
            'name' => $validated['name'] ?? $member->name,
            'role' => $validated['role'] ?? $member->role,
            'background' => $validated['background'] ?? $member->background,
            'bio' => $validated['bio'] ?? $member->bio,
            'image_url' => $validated['image'] ?? $member->image_url,
            'order' => $validated['order'] ?? $member->order,
        ]);

        $this->contentService->clearContentCache();

        return response()->json([
            'data' => new TeamMemberResource($member->fresh()),
            'message' => 'Team member updated successfully',
        ]);
    }

    /**
     * Delete a team member (admin only).
     */
    public function destroyTeamMember(int $id): JsonResponse
    {
        $member = TeamMember::findOrFail($id);
        $member->delete();

        $this->contentService->clearContentCache();

        return response()->json([
            'message' => 'Team member deleted successfully',
        ]);
    }

    /**
     * Update ordering for team members (admin only).
     */
    public function updateTeamOrder(TeamOrderRequest $request): JsonResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($validated) {
            foreach ($validated['order'] as $index => $id) {
                TeamMember::where('id', $id)->update(['order' => $index]);
            }
        });

        $this->contentService->clearContentCache();

        return response()->json([
            'message' => 'Team order updated successfully',
        ]);
    }

    /**
     * Create a new partner (admin only).
     */
    public function storePartner(PartnerRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $order = $validated['order'] ?? ((Partner::max('order') ?? -1) + 1);

        $partner = Partner::create([
            'name' => $validated['name'],
            'order' => $order,
        ]);

        $this->contentService->clearContentCache();

        return response()->json([
            'data' => new PartnerResource($partner),
            'message' => 'Partner created successfully',
        ], 201);
    }

    /**
     * Update a partner (admin only).
     */
    public function updatePartner(PartnerRequest $request, $id): JsonResponse
    {
        $partner = Partner::findOrFail((int) $id);

        $validated = $request->validated();

        $partner->update([
            'name' => $validated['name'] ?? $partner->name,
            'order' => $validated['order'] ?? $partner->order,
        ]);

        $this->contentService->clearContentCache();

        return response()->json([
            'data' => new PartnerResource($partner->fresh()),
            'message' => 'Partner updated successfully',
        ]);
    }

    /**
     * Delete a partner (admin only).
     */
    public function destroyPartner(int $id): JsonResponse
    {
        $partner = Partner::findOrFail($id);
        $partner->delete();

        $this->contentService->clearContentCache();

        return response()->json([
            'message' => 'Partner deleted successfully',
        ]);
    }

    /**
     * Update ordering for partners (admin only).
     */
    public function updatePartnerOrder(PartnerOrderRequest $request): JsonResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($validated) {
            foreach ($validated['order'] as $index => $id) {
                Partner::where('id', $id)->update(['order' => $index]);
            }
        });

        $this->contentService->clearContentCache();

        return response()->json([
            'message' => 'Partners order updated successfully',
        ]);
    }

}
