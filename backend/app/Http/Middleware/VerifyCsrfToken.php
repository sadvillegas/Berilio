<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken as Middleware;

class VerifyCsrfToken extends Middleware
{
    /**
     * The URIs that should be excluded from CSRF verification.
     * For API routes, we typically exclude all API endpoints since we use token-based auth.
     */
    protected $except = [
        'api/*',
    ];
}

