<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AboutProfile;
use App\Models\AboutStory;
use App\Models\AboutValue;
use App\Models\CulturalItem;
use App\Models\Partner;
use App\Models\Service;
use App\Models\TeamMember;
use App\Models\Work;
use App\Services\ContentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContentController extends Controller
{
    public function __construct(
        private ContentService $contentService
    ) {}

    /**
     * Get all content aggregated in a single response.
     */
    public function index(): JsonResponse
    {
        try {
            $content = $this->contentService->getAllContent();

            return response()->json([
                'data' => $content,
                'meta' => [
                    'timestamp' => now()->timestamp,
                    'version' => '1.0',
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to fetch content',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get hero section content.
     */
    public function hero(): JsonResponse
    {
        try {
            $hero = $this->contentService->getHero();

            return response()->json([
                'data' => $hero,
                'meta' => [
                    'timestamp' => now()->timestamp,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to fetch hero content',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update hero section content (admin only).
     */
    public function updateHero(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'headline' => 'sometimes|string|max:500',
            'subheading' => 'sometimes|string|max:1000',
            'primaryCta' => 'sometimes|string|max:100',
            'secondaryCta' => 'sometimes|string|max:100',
        ]);

        try {
            $this->contentService->updateHero($validated);

            return response()->json([
                'data' => $this->contentService->getHero(),
                'message' => 'Hero content updated successfully',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to update hero content',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get services list.
     */
    public function services(): JsonResponse
    {
        try {
            $services = $this->contentService->getServices();

            return response()->json([
                'data' => $services,
                'meta' => [
                    'timestamp' => now()->timestamp,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to fetch services',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update services (admin only).
     */
    public function updateServices(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'services' => 'required|array',
            'services.*.id' => 'required|exists:services,id',
            'services.*.title' => 'required|string|max:255',
            'services.*.description' => 'required|string|max:1000',
            'services.*.iconName' => 'required|string|max:100',
            'services.*.order' => 'sometimes|integer',
        ]);

        try {
            foreach ($validated['services'] as $serviceData) {
                Service::where('id', $serviceData['id'])->update([
                    'title' => $serviceData['title'],
                    'description' => $serviceData['description'],
                    'icon_name' => $serviceData['iconName'],
                    'order' => $serviceData['order'] ?? 0,
                ]);
            }

            $this->contentService->clearContentCache();

            return response()->json([
                'data' => $this->contentService->getServices(),
                'message' => 'Services updated successfully',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to update services',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Create a new service (admin only).
     */
    public function createService(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string|max:1000',
            'iconName' => 'required|string|max:100',
            'order' => 'sometimes|integer',
        ]);

        try {
            $service = Service::create([
                'title' => $validated['title'],
                'description' => $validated['description'],
                'icon_name' => $validated['iconName'],
                'order' => $validated['order'] ?? 0,
            ]);

            $this->contentService->clearContentCache();

            return response()->json([
                'data' => [
                    'id' => $service->id,
                    'title' => $service->title,
                    'description' => $service->description,
                    'iconName' => $service->icon_name,
                ],
                'message' => 'Service created successfully',
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to create service',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Delete a service (admin only).
     */
    public function deleteService(int $id): JsonResponse
    {
        try {
            $service = Service::findOrFail($id);
            $service->delete();

            $this->contentService->clearContentCache();

            return response()->json([
                'message' => 'Service deleted successfully',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to delete service',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get work/portfolio items.
     */
    public function work(): JsonResponse
    {
        try {
            $work = $this->contentService->getWork();

            return response()->json([
                'data' => $work,
                'meta' => [
                    'timestamp' => now()->timestamp,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to fetch work items',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get music/cultural items.
     */
    public function music(): JsonResponse
    {
        try {
            $music = $this->contentService->getMusic();

            return response()->json([
                'data' => $music,
                'meta' => [
                    'timestamp' => now()->timestamp,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to fetch music items',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get cultural section headers.
     */
    public function cultural(): JsonResponse
    {
        try {
            $cultural = $this->contentService->getCultural();

            return response()->json([
                'data' => $cultural,
                'meta' => [
                    'timestamp' => now()->timestamp,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to fetch cultural content',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update cultural section (admin only).
     */
    public function updateCultural(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'headline' => 'sometimes|string|max:500',
            'subheading' => 'sometimes|string|max:1000',
        ]);

        try {
            $this->contentService->updateCultural($validated);

            return response()->json([
                'data' => $this->contentService->getCultural(),
                'message' => 'Cultural content updated successfully',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to update cultural content',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get about section content.
     */
    public function about(): JsonResponse
    {
        try {
            $about = $this->contentService->getAbout();

            return response()->json([
                'data' => $about,
                'meta' => [
                    'timestamp' => now()->timestamp,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to fetch about content',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get contact information.
     */
    public function contact(): JsonResponse
    {
        try {
            $contact = $this->contentService->getContact();

            return response()->json([
                'data' => $contact,
                'meta' => [
                    'timestamp' => now()->timestamp,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to fetch contact information',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update contact information (admin only).
     */
    public function updateContact(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => 'sometimes|email|max:255',
            'phone' => 'sometimes|string|max:50',
            'address' => 'sometimes|string|max:500',
            'status' => 'sometimes|in:OPEN,CLOSED,LIMITED,WAITLIST',
        ]);

        try {
            $this->contentService->updateContact($validated);

            return response()->json([
                'data' => $this->contentService->getContact(),
                'message' => 'Contact information updated successfully',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to update contact information',
                'message' => $e->getMessage(),
            ], 500);
        }
    }
}

