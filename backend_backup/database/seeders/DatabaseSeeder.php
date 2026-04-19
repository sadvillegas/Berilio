<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     * Orchestrates all seeders in the proper order.
     */
    public function run(): void
    {
        $this->command->info('Starting database seeding...');
        $this->command->newLine();

        try {
            // 1. User seeder (admin access first)
            $this->call(UserSeeder::class);
            $this->command->newLine();

            // 2. Content blocks (base content)
            $this->call(ContentBlockSeeder::class);
            $this->command->newLine();

            // 3. Services
            $this->call(ServiceSeeder::class);
            $this->command->newLine();

            // 4. Works
            $this->call(WorkSeeder::class);
            $this->command->newLine();

            // 5. Cultural items
            $this->call(CulturalItemSeeder::class);
            $this->command->newLine();

            // 6. About page content
            $this->call(AboutSeeder::class);
            $this->command->newLine();

            $this->command->info('✅ Database seeding completed successfully!');
        } catch (\Exception $e) {
            $this->command->error('❌ Database seeding failed: ' . $e->getMessage());
            throw $e;
        }
    }
}

