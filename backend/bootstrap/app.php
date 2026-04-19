<?php

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->api(prepend: [
            \App\Http\Middleware\CorsMiddleware::class,
        ]);
    })
    ->withSchedule(function (Schedule $schedule): void {
        // Daily database backup at 2:00 AM
        $schedule->command('db:backup --compress')
            ->dailyAt('02:00')
            ->onSuccess(function () {
                \Illuminate\Support\Facades\Log::info('Database backup completed successfully');
            })
            ->onFailure(function () {
                \Illuminate\Support\Facades\Log::error('Database backup failed');
            });

        // Optional: Queue worker monitoring
        // Ensures queue workers are always running
        $schedule->command('queue:work --stop-when-empty')
            ->everyMinute()
            ->withoutOverlapping();
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
