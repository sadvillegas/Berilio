<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TeamMember extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'role',
        'background',
        'bio',
        'image_url',
        'order',
    ];

    protected $casts = [
        'order' => 'integer',
    ];

    /**
     * Scope a query to order team members by order field.
     */
    public function scopeOrdered($query)
    {
        return $query->orderBy('order');
    }
}

