<?php

use App\Http\Controllers\Api\AdminInquiryController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ContentController;
use App\Http\Controllers\Api\InquiryController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Public Content Endpoints
Route::middleware(['throttle:60,1'])->group(function () {
    Route::get('/content', [ContentController::class, 'index']);
    Route::get('/content/hero', [ContentController::class, 'hero']);
    Route::get('/content/services', [ContentController::class, 'services']);
    Route::get('/content/work', [ContentController::class, 'work']);
    Route::get('/content/music', [ContentController::class, 'music']);
    Route::get('/content/cultural', [ContentController::class, 'cultural']);
    Route::get('/content/about', [ContentController::class, 'about']);
    Route::get('/content/contact', [ContentController::class, 'contact']);
});

// Public Inquiry Submission
Route::middleware(['throttle:10,1'])->group(function () {
    Route::post('/inquiries', [InquiryController::class, 'store']);
});

// Authentication Endpoints
Route::post('/auth/login', [AuthController::class, 'login']);

// Protected Admin Routes
Route::middleware(['auth:sanctum', 'throttle:60,1'])->group(function () {
    // Auth
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // Content Updates
    Route::put('/content/hero', [ContentController::class, 'updateHero']);
    Route::put('/content/services', [ContentController::class, 'updateServices']);
    Route::post('/content/services', [ContentController::class, 'createService']);
    Route::delete('/content/services/{id}', [ContentController::class, 'deleteService']);
    Route::put('/content/cultural', [ContentController::class, 'updateCultural']);
    Route::put('/content/contact', [ContentController::class, 'updateContact']);

    // Inquiry Management
    Route::get('/admin/inquiries', [AdminInquiryController::class, 'index']);
    Route::get('/admin/inquiries/{id}', [AdminInquiryController::class, 'show']);
    Route::put('/admin/inquiries/{id}/status', [AdminInquiryController::class, 'updateStatus']);
});

