<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AboutStoryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'title' => $this->title ?? '',
            'body' => $this->body ?? '',
            'imagePrimary' => $this->image_primary_url ?? '',
            'imageSecondary' => $this->image_secondary_url ?? '',
        ];
    }
}
