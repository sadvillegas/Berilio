<?php

namespace Database\Seeders;

use App\Models\Work;
use Illuminate\Database\Seeder;

class WorkSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * Seeds work/portfolio items from constants.tsx (WORK_ITEMS array).
     */
    public function run(): void
    {
        $this->command->info('Seeding works...');

        $works = [
            [
                'title' => 'Apex Summit 2024',
                'category' => 'Corporate Conference',
                'description' => 'Atmospheric design for 500+ attendees.',
                'image_url' => 'https://picsum.photos/800/600?random=1',
                'order' => 0,
            ],
            [
                'title' => 'Lumina Launch',
                'category' => 'Product Reveal',
                'description' => 'Technical direction and immersive lighting.',
                'image_url' => 'https://picsum.photos/800/600?random=2',
                'order' => 1,
            ],
            [
                'title' => 'Vanguard Gala',
                'category' => 'Awards Ceremony',
                'description' => 'Bespoke spatial audio and projection mapping.',
                'image_url' => 'https://picsum.photos/800/600?random=3',
                'order' => 2,
            ],
            [
                'title' => 'Synthetix Night',
                'category' => 'Cultural Event',
                'description' => 'Label showcase and experimental visuals.',
                'image_url' => 'https://picsum.photos/800/600?random=4',
                'order' => 3,
            ],
        ];

        foreach ($works as $work) {
            Work::updateOrCreate(
                ['title' => $work['title']],
                $work
            );
        }

        $this->command->info('Works seeded successfully.');
    }
}

