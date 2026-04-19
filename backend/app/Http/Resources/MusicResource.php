<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MusicResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     */
    public function toArray(Request $request): array
    {
        $provider = $this->provider ?: 'soundcloud';
        $externalUrl = $this->external_url ?: $this->link;

        return [
            'id' => $this->id,
            'title' => $this->title,
            'artist' => $this->artist,
            'catalogNumber' => $this->catalog_number,
            'format' => $this->format,
            'image' => $this->image_url,
            'provider' => $provider,
            'embedUrl' => $this->resolveEmbedUrl($provider, $this->embed_url, $externalUrl),
            'externalUrl' => $externalUrl,
            'type' => $this->type,
        ];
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
}
