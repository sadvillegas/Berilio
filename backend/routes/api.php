<?php

use App\Http\Controllers\Api\AdminInquiryController;
use App\Http\Controllers\Api\AdminAboutController;
use App\Http\Controllers\Api\AdminMusicController;
use App\Http\Controllers\Api\AdminWorkController;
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
    Route::get('/content/work/categories', [ContentController::class, 'workCategories']);
    Route::get('/content/events', [ContentController::class, 'events']);
    Route::get('/content/music', [ContentController::class, 'music']);
    Route::get('/content/cultural', [ContentController::class, 'cultural']);
    Route::get('/content/spotlight', [ContentController::class, 'spotlight']);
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
    Route::put('/content/events', [ContentController::class, 'updateEvents']);
    Route::put('/content/contact', [ContentController::class, 'updateContact']);
    Route::put('/content/about/profile', [AdminAboutController::class, 'updateProfile']);
    Route::put('/content/about/story', [AdminAboutController::class, 'updateStory']);
    Route::put('/content/work/categories', [ContentController::class, 'updateWorkCategories']);
    Route::put('/content/spotlight', [ContentController::class, 'updateSpotlight']);

    // Work (Events) Management
    Route::put('/admin/work/order', [AdminWorkController::class, 'updateOrder']);
    Route::post('/admin/work', [AdminWorkController::class, 'store']);
    Route::put('/admin/work/{id}', [AdminWorkController::class, 'update']);
    Route::delete('/admin/work/{id}', [AdminWorkController::class, 'destroy']);

    // Music Management
    Route::put('/admin/music/order', [AdminMusicController::class, 'updateOrder']);
    Route::post('/admin/music', [AdminMusicController::class, 'store']);
    Route::put('/admin/music/{id}', [AdminMusicController::class, 'update']);
    Route::delete('/admin/music/{id}', [AdminMusicController::class, 'destroy']);

    // Inquiry Management
    Route::get('/admin/inquiries', [AdminInquiryController::class, 'index']);
    Route::get('/admin/inquiries/{id}', [AdminInquiryController::class, 'show']);
    Route::put('/admin/inquiries/{id}/status', [AdminInquiryController::class, 'updateStatus']);

    // About Management
    Route::post('/admin/about/values', [AdminAboutController::class, 'storeValue']);
    Route::put('/admin/about/values/order', [AdminAboutController::class, 'updateValuesOrder']);
    Route::put('/admin/about/values/{id}', [AdminAboutController::class, 'updateValue'])
        ->whereNumber('id');
    Route::delete('/admin/about/values/{id}', [AdminAboutController::class, 'destroyValue'])
        ->whereNumber('id');

    Route::post('/admin/about/team', [AdminAboutController::class, 'storeTeamMember']);
    Route::put('/admin/about/team/order', [AdminAboutController::class, 'updateTeamOrder']);
    Route::put('/admin/about/team/{id}', [AdminAboutController::class, 'updateTeamMember'])
        ->whereNumber('id');
    Route::delete('/admin/about/team/{id}', [AdminAboutController::class, 'destroyTeamMember'])
        ->whereNumber('id');

    Route::post('/admin/about/partners', [AdminAboutController::class, 'storePartner']);
    Route::put('/admin/about/partners/order', [AdminAboutController::class, 'updatePartnerOrder']);
    Route::put('/admin/about/partners/{id}', [AdminAboutController::class, 'updatePartner'])
        ->whereNumber('id');
    Route::delete('/admin/about/partners/{id}', [AdminAboutController::class, 'destroyPartner'])
        ->whereNumber('id');
});
