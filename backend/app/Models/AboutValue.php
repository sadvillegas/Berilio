<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AboutValue extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'icon_name',
        'number',
        'order',
    ];

    protected $casts = [
        'order' => 'integer',
    ];

    /**
     * Scope a query to order values by order field.
     */
    public function scopeOrdered($query)
    {
        return $query->orderBy('order');
    }
}

