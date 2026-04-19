<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ServiceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'type' => $this->type ?? 'events',
            'iconName' => $this->icon_name,
            'packages' => $this->packages ?? [],
            'order' => $this->order,
        ];
    }
}
