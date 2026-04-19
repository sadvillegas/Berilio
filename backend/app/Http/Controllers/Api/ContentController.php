<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Content\ContactUpdateRequest;
use App\Http\Requests\Content\CulturalUpdateRequest;
use App\Http\Requests\Content\EventsUpdateRequest;
use App\Http\Requests\Content\HeroUpdateRequest;
use App\Http\Requests\Content\ServiceCreateRequest;
use App\Http\Requests\Content\ServicesUpdateRequest;
use App\Http\Requests\Content\SpotlightUpdateRequest;
use App\Http\Requests\Content\WorkCategoriesUpdateRequest;
use App\Models\Service;
use App\Services\ContentService;
use Illuminate\Http\JsonResponse;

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
    public function updateHero(HeroUpdateRequest $request): JsonResponse
    {
        $validated = $request->validated();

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
    public function updateServices(ServicesUpdateRequest $request): JsonResponse
    {
        $validated = $request->validated();

        try {
            // Validate that services aren't changing types in a way that exceeds limits
            $serviceTypeChanges = [];
            foreach ($validated['services'] as $serviceData) {
                $existingService = Service::find($serviceData['id']);
                if ($existingService && $existingService->type !== $serviceData['type']) {
                    // Service is changing type - validate new type doesn't exceed limit
                    $newTypeCount = Service::where('type', $serviceData['type'])->count();
                    if ($newTypeCount >= 3) {
                        return response()->json([
                            'error' => 'Service limit exceeded',
                            'message' => "Cannot change service type to '{$serviceData['type']}' - already at limit of 3 items.",
                        ], 422);
                    }
                }
            }

            foreach ($validated['services'] as $serviceData) {
                Service::where('id', $serviceData['id'])->update([
                    'title' => $serviceData['title'],
                    'description' => $serviceData['description'],
                    'type' => $serviceData['type'],
                    'icon_name' => $serviceData['iconName'],
                    'packages' => $serviceData['packages'] ?? [],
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
    public function createService(ServiceCreateRequest $request): JsonResponse
    {
        $validated = $request->validated();

        try {
            $existingCount = Service::where('type', $validated['type'])->count();
            if ($existingCount >= 3) {
                return response()->json([
                    'error' => 'Service limit exceeded',
                    'message' => 'Each service type can only have up to 3 items.',
                ], 422);
            }

            $service = Service::create([
                'title' => $validated['title'],
                'description' => $validated['description'],
                'type' => $validated['type'],
                'icon_name' => $validated['iconName'],
                'packages' => $validated['packages'] ?? [],
                'order' => $validated['order'] ?? 0,
            ]);

            $this->contentService->clearContentCache();

            return response()->json([
                'data' => [
                    'id' => $service->id,
                    'title' => $service->title,
                    'description' => $service->description,
                    'type' => $service->type,
                    'iconName' => $service->icon_name,
                    'packages' => $service->packages ?? [],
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
     * Get event categories.
     */
    public function workCategories(): JsonResponse
    {
        try {
            $categories = $this->contentService->getEventCategories();

            return response()->json([
                'data' => $categories,
                'meta' => [
                    'timestamp' => now()->timestamp,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to fetch event categories',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get events section content.
     */
    public function events(): JsonResponse
    {
        try {
            $events = $this->contentService->getEventsSection();

            return response()->json([
                'data' => $events,
                'meta' => [
                    'timestamp' => now()->timestamp,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to fetch events content',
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
     * Get spotlight selections.
     */
    public function spotlight(): JsonResponse
    {
        try {
            $spotlight = $this->contentService->getSpotlight();

            return response()->json([
                'data' => $spotlight,
                'meta' => [
                    'timestamp' => now()->timestamp,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to fetch spotlight data',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update cultural section (admin only).
     */
    public function updateCultural(CulturalUpdateRequest $request): JsonResponse
    {
        $validated = $request->validated();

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
     * Update events section (admin only).
     */
    public function updateEvents(EventsUpdateRequest $request): JsonResponse
    {
        $validated = $request->validated();

        try {
            $this->contentService->updateEventsSection($validated);

            return response()->json([
                'data' => $this->contentService->getEventsSection(),
                'message' => 'Events content updated successfully',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to update events content',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update spotlight selections (admin only).
     */
    public function updateSpotlight(SpotlightUpdateRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $payload = [];
        if (array_key_exists('events', $validated)) {
            $payload['events'] = array_values(array_unique($validated['events']));
        }
        if (array_key_exists('recordings', $validated)) {
            $payload['recordings'] = array_values(array_unique($validated['recordings']));
        }
        if (array_key_exists('sessions', $validated)) {
            $payload['sessions'] = array_values(array_unique($validated['sessions']));
        }

        try {
            $this->contentService->updateSpotlight($payload);

            return response()->json([
                'data' => $this->contentService->getSpotlight(),
                'message' => 'Spotlight updated successfully',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to update spotlight data',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update event categories (admin only).
     */
    public function updateWorkCategories(WorkCategoriesUpdateRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $categories = [];
        foreach ($validated['categories'] as $category) {
            $trimmed = trim($category);
            if ($trimmed === '') {
                continue;
            }
            $categories[] = $trimmed;
        }

        $categories = array_values(array_unique($categories));

        try {
            $this->contentService->updateEventCategories($categories);

            return response()->json([
                'data' => $this->contentService->getEventCategories(),
                'message' => 'Event categories updated successfully',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to update event categories',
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
    public function updateContact(ContactUpdateRequest $request): JsonResponse
    {
        $validated = $request->validated();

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
