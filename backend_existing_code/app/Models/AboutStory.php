<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AboutStory extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'body',
        'image_primary_url',
        'image_secondary_url',
    ];

    /**
     * Get the single story instance (there should only be one).
     */
    public static function getStory()
    {
        return static::first() ?? new static();
    }
}

