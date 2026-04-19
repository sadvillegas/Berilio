<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

class CreateAdminUser extends Command
{
    protected $signature = 'admin:create';
    protected $description = 'Create admin user from environment variables';

    public function handle()
    {
        $adminEmail = env('ADMIN_EMAIL', 'oscar2_11@hotmail.com');
        $adminPassword = env('ADMIN_DEFAULT_PASSWORD');

        if (!$adminPassword) {
            $this->error('ADMIN_DEFAULT_PASSWORD not set in .env file');
            return 1;
        }

        $user = User::firstOrCreate(
            ['email' => $adminEmail],
            [
                'name' => 'Admin',
                'password' => Hash::make($adminPassword),
                'email_verified_at' => now(),
            ]
        );

        if ($user->wasRecentlyCreated) {
            $this->info("✓ Admin user created successfully!");
        } else {
            $this->info("✓ Admin user already exists. Updating password...");
            $user->password = Hash::make($adminPassword);
            $user->save();
            $this->info("✓ Password updated successfully!");
        }

        $this->newLine();
        $this->info("Admin Email: {$adminEmail}");
        $this->info("Admin ID: {$user->id}");
        $this->newLine();

        return 0;
    }
}
