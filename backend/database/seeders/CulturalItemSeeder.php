<?php

namespace Database\Seeders;

use App\Models\CulturalItem;
use Illuminate\Database\Seeder;
use Database\Seeders\SeedData;

class CulturalItemSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * Seeds cultural items (music releases/mixes) from constants.tsx (MUSIC_ITEMS array).
     */
    public function run(): void
    {
        $this->command->info('Seeding cultural items...');

        $items = SeedData::culturalItems();

        foreach ($items as $item) {
            CulturalItem::updateOrCreate(
                ['catalog_number' => $item['catalog_number']],
                $item
            );
        }

        $this->command->info('Cultural items seeded successfully.');
    }
}
