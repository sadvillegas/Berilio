<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CulturalItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'artist',
        'catalog_number',
        'format',
        'type',
        'provider',
        'image_url',
        'embed_url',
        'external_url',
        'link',
        'order',
    ];

    protected $casts = [
        'order' => 'integer',
    ];

    /**
     * Scope a query to order cultural items by order field.
     */
    public function scopeOrdered($query)
    {
        return $query->orderBy('order');
    }

    /**
     * Scope a query to filter by type.
     */
    public function scopeOfType($query, string $type)
    {
        return $query->where('type', $type);
    }
}
