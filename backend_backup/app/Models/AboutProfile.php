<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AboutProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'headline',
        'subheading',
        'image_url',
    ];

    /**
     * Get the single profile instance (there should only be one).
     */
    public static function getProfile()
    {
        return static::first() ?? new static();
    }
}

