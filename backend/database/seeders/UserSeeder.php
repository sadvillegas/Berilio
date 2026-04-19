<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * Creates the default admin user for CMS access.
     */
    public function run(): void
    {
        $this->command->info('Seeding admin user...');

        User::updateOrCreate(
            ['email' => 'admin@berilio.com'],
            [
                'name' => 'Admin',
                'password' => Hash::make('password'),
            ]
        );

        $this->command->info('Admin user created: admin@berilio.com (password: password)');
        $this->command->warn('⚠️  Please change the default password after first login!');
    }
}

