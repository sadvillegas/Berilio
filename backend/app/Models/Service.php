<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'type',
        'icon_name',
        'packages',
        'order',
    ];

    protected $casts = [
        'order' => 'integer',
        'packages' => 'array',
    ];

    /**
     * Scope a query to order services by order field.
     */
    public function scopeOrdered($query)
    {
        return $query->orderBy('order');
    }
}
