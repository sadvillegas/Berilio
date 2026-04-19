<?php

/*
 * Standalone script to create admin user
 * Run: php create_admin.php
 */

require __DIR__.'/vendor/autoload.php';

// Load .env from parent directory (Forge puts it in project root)
$dotenv = Dotenv\Dotenv::createImmutable(dirname(__DIR__));
$dotenv->load();

$app = require_once __DIR__.'/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use App\Models\User;
use Illuminate\Support\Facades\Hash;

echo "Creating admin user...\n";

// Read from Laravel environment (loaded from .env file)
$adminEmail = env('ADMIN_EMAIL', 'oscar2_11@hotmail.com');
$adminPassword = env('ADMIN_DEFAULT_PASSWORD');

if (!$adminPassword) {
    echo "ERROR: ADMIN_DEFAULT_PASSWORD not set in .env file\n";
    echo "Checked APP_NAME: " . env('APP_NAME', 'not found') . "\n";
    exit(1);
}

try {
    $user = User::firstOrCreate(
        ['email' => $adminEmail],
        [
            'name' => 'Admin',
            'password' => Hash::make($adminPassword),
            'email_verified_at' => now(),
        ]
    );

    if ($user->wasRecentlyCreated) {
        echo "✓ Admin user created successfully!\n";
    } else {
        echo "✓ Admin user already exists. Updating password...\n";
        $user->password = Hash::make($adminPassword);
        $user->save();
        echo "✓ Password updated successfully!\n";
    }

    echo "\nAdmin Email: {$adminEmail}\n";
    echo "Admin ID: {$user->id}\n";
    echo "\nDone!\n";

} catch (Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
    exit(1);
}
