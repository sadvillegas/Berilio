<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ContentBlock extends Model
{
    use HasFactory;

    protected $fillable = [
        'type',
        'key',
        'value',
    ];

    /**
     * Get a content block value by type and key.
     */
    public static function getValue(string $type, string $key, $default = null)
    {
        $block = static::where('type', $type)
            ->where('key', $key)
            ->first();

        return $block ? $block->value : $default;
    }

    /**
     * Set a content block value by type and key.
     */
    public static function setValue(string $type, string $key, $value): void
    {
        static::updateOrCreate(
            ['type' => $type, 'key' => $key],
            ['value' => $value]
        );
    }
}

