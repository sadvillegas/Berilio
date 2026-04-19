<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * Creates or updates the admin user for production.
     * Uses ADMIN_DEFAULT_PASSWORD from environment or a secure default.
     */
    public function run(): void
    {
        $adminEmail = env('ADMIN_EMAIL', 'admin@berilio.au');
        $adminPassword = env('ADMIN_DEFAULT_PASSWORD');

        if (!$adminPassword) {
            $this->command->warn('⚠️  ADMIN_DEFAULT_PASSWORD not set in .env');
            $this->command->warn('Using temporary password: ChangeMe123!');
            $this->command->warn('Please change this immediately after first login!');
            $adminPassword = 'ChangeMe123!';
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
            $this->command->info("✓ Admin user created: {$adminEmail}");
        } else {
            $this->command->info("✓ Admin user already exists: {$adminEmail}");

            // Optionally update password if it changed in env
            if ($adminPassword !== 'ChangeMe123!') {
                $user->password = Hash::make($adminPassword);
                $user->save();
                $this->command->info("✓ Admin password updated");
            }
        }

        $this->command->newLine();
        $this->command->info('Admin credentials:');
        $this->command->line("Email: {$adminEmail}");
        $this->command->line('Password: [from ADMIN_DEFAULT_PASSWORD env variable]');
        $this->command->newLine();
    }
}
