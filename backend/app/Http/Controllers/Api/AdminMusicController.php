<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\MusicItemRequest;
use App\Http\Requests\Admin\MusicOrderRequest;
use App\Http\Resources\MusicResource;
use App\Models\CulturalItem;
use App\Services\ContentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AdminMusicController extends Controller
{
    public function __construct(
        private ContentService $contentService
    ) {}

    /**
     * Create a new music item (admin only).
     */
    public function store(MusicItemRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $this->assertProviderUrls(
            $validated['provider'],
            $validated['embedUrl'] ?? null,
            $validated['externalUrl'] ?? null
        );

        $order = $validated['order'] ?? ((CulturalItem::max('order') ?? -1) + 1);
        $embedUrl = $this->resolveEmbedUrl(
            $validated['provider'],
            $validated['embedUrl'] ?? null,
            $validated['externalUrl'] ?? null
        );

        $item = CulturalItem::create([
            'title' => $validated['title'],
            'artist' => $validated['artist'],
            'catalog_number' => $validated['catalogNumber'],
            'format' => $validated['format'],
            'type' => $validated['type'],
            'provider' => $validated['provider'],
            'image_url' => $validated['image'],
            'embed_url' => $embedUrl,
            'external_url' => $validated['externalUrl'],
            'order' => $order,
        ]);

        $this->contentService->clearContentCache();

        return response()->json([
            'data' => new MusicResource($item),
            'message' => 'Music item created successfully',
        ], 201);
    }

    /**
     * Update a music item (admin only).
     */
    public function update(MusicItemRequest $request, int $id): JsonResponse
    {
        $item = CulturalItem::findOrFail($id);

        $validated = $request->validated();

        $provider = $validated['provider'] ?? $item->provider;
        $embedUrl = array_key_exists('embedUrl', $validated) ? $validated['embedUrl'] : $item->embed_url;
        $externalUrl = array_key_exists('externalUrl', $validated) ? $validated['externalUrl'] : $item->external_url;

        if ($provider === 'bandcamp' && !$embedUrl) {
            throw ValidationException::withMessages([
                'embedUrl' => ['Embed URL is required for Bandcamp.'],
            ]);
        }

        if (!$externalUrl) {
            throw ValidationException::withMessages([
                'externalUrl' => ['External URL is required.'],
            ]);
        }

        $this->assertProviderUrls($provider, $embedUrl, $externalUrl);

        $resolvedEmbedUrl = $this->resolveEmbedUrl($provider, $embedUrl, $externalUrl);

        $item->update([
            'title' => $validated['title'] ?? $item->title,
            'artist' => $validated['artist'] ?? $item->artist,
            'catalog_number' => $validated['catalogNumber'] ?? $item->catalog_number,
            'format' => $validated['format'] ?? $item->format,
            'type' => $validated['type'] ?? $item->type,
            'provider' => $provider,
            'image_url' => $validated['image'] ?? $item->image_url,
            'embed_url' => $resolvedEmbedUrl,
            'external_url' => $externalUrl,
            'order' => $validated['order'] ?? $item->order,
        ]);

        $this->contentService->clearContentCache();

        return response()->json([
            'data' => new MusicResource($item->fresh()),
            'message' => 'Music item updated successfully',
        ]);
    }

    /**
     * Delete a music item (admin only).
     */
    public function destroy(int $id): JsonResponse
    {
        $item = CulturalItem::findOrFail($id);
        $item->delete();

        $this->contentService->clearContentCache();

        return response()->json([
            'message' => 'Music item deleted successfully',
        ]);
    }

    /**
     * Update ordering for music items (admin only).
     */
    public function updateOrder(MusicOrderRequest $request): JsonResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($validated) {
            foreach ($validated['order'] as $index => $id) {
                CulturalItem::where('id', $id)->update(['order' => $index]);
            }
        });

        $this->contentService->clearContentCache();

        return response()->json([
            'message' => 'Music order updated successfully',
        ]);
    }

    private function resolveEmbedUrl(string $provider, ?string $embedUrl, ?string $externalUrl): ?string
    {
        if ($embedUrl) {
            return $embedUrl;
        }

        if ($provider !== 'soundcloud' || !$externalUrl) {
            return null;
        }

        return 'https://w.soundcloud.com/player/?url=' . urlencode($externalUrl);
    }

    private function assertProviderUrls(string $provider, ?string $embedUrl, ?string $externalUrl): void
    {
        if ($embedUrl) {
            $isSoundCloudEmbed = str_contains($embedUrl, 'w.soundcloud.com/player');
            $isBandcampEmbed = str_contains($embedUrl, 'bandcamp.com/EmbeddedPlayer');

            if ($provider === 'soundcloud' && !$isSoundCloudEmbed) {
                throw ValidationException::withMessages([
                    'embedUrl' => ['SoundCloud embed URL must include w.soundcloud.com/player.'],
                ]);
            }

            if ($provider === 'bandcamp' && !$isBandcampEmbed) {
                throw ValidationException::withMessages([
                    'embedUrl' => ['Bandcamp embed URL must include bandcamp.com/EmbeddedPlayer.'],
                ]);
            }
        }

        if ($externalUrl) {
            $isSoundCloudLink = str_contains($externalUrl, 'soundcloud.com');
            $isBandcampLink = str_contains($externalUrl, 'bandcamp.com');

            if ($provider === 'soundcloud' && !$isSoundCloudLink) {
                throw ValidationException::withMessages([
                    'externalUrl' => ['SoundCloud external URL must be on soundcloud.com.'],
                ]);
            }

            if ($provider === 'bandcamp' && !$isBandcampLink) {
                throw ValidationException::withMessages([
                    'externalUrl' => ['Bandcamp external URL must be on bandcamp.com.'],
                ]);
            }
        }
    }
}
