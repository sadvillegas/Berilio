<?php

namespace Database\Seeders;

use App\Models\Service;
use Illuminate\Database\Seeder;
use Database\Seeders\SeedData;

class ServiceSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * Seeds service items from constants.tsx (SERVICES array).
     */
    public function run(): void
    {
        $this->command->info('Seeding services...');

        $services = SeedData::services();

        foreach ($services as $service) {
            Service::updateOrCreate(
                ['title' => $service['title']],
                $service
            );
        }

        $this->command->info('Services seeded successfully.');
    }
}
