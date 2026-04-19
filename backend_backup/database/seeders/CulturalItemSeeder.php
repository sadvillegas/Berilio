<?php

namespace Database\Seeders;

use App\Models\CulturalItem;
use Illuminate\Database\Seeder;

class CulturalItemSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * Seeds cultural items (music releases/mixes) from constants.tsx (MUSIC_ITEMS array).
     */
    public function run(): void
    {
        $this->command->info('Seeding cultural items...');

        $items = [
            [
                'title' => 'Kinetic EP',
                'artist' => 'Mylk & Hny',
                'catalog_number' => 'BER-004',
                'format' => 'Digital / 12"',
                'type' => 'release',
                'image_url' => 'https://picsum.photos/800/800?grayscale&random=10',
                'link' => null,
                'order' => 0,
            ],
            [
                'title' => 'Warehouse Session II',
                'artist' => 'Various Artists',
                'catalog_number' => 'MIX-002',
                'format' => 'Live Recording',
                'type' => 'mix',
                'image_url' => 'https://picsum.photos/800/800?grayscale&random=11',
                'link' => null,
                'order' => 1,
            ],
            [
                'title' => 'Structures',
                'artist' => 'Solenoid',
                'catalog_number' => 'BER-002',
                'format' => 'Digital',
                'type' => 'release',
                'image_url' => 'https://picsum.photos/800/800?grayscale&random=12',
                'link' => null,
                'order' => 2,
            ],
            [
                'title' => 'Signal Broadcast 01',
                'artist' => 'Berilio Soundsystem',
                'catalog_number' => 'MIX-001',
                'format' => 'Radio Stream',
                'type' => 'mix',
                'image_url' => 'https://picsum.photos/800/800?grayscale&random=13',
                'link' => null,
                'order' => 3,
            ],
        ];

        foreach ($items as $item) {
            CulturalItem::updateOrCreate(
                ['catalog_number' => $item['catalog_number']],
                $item
            );
        }

        $this->command->info('Cultural items seeded successfully.');
    }
}

