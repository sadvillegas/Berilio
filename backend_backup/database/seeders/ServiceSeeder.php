<?php

namespace Database\Seeders;

use App\Models\Service;
use Illuminate\Database\Seeder;

class ServiceSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * Seeds service items from constants.tsx (SERVICES array).
     */
    public function run(): void
    {
        $this->command->info('Seeding services...');

        $services = [
            [
                'title' => 'Technical Production',
                'description' => 'Rigorous audio, visual, and lighting engineering. We ensure flawless execution for high-stakes environments.',
                'icon_name' => 'Settings',
                'order' => 0,
            ],
            [
                'title' => 'Spatial Design',
                'description' => 'Custom stage design and atmospheric integration. We translate brand identity into physical space.',
                'icon_name' => 'Layers',
                'order' => 1,
            ],
            [
                'title' => 'Logistics & Ops',
                'description' => 'Comprehensive planning and on-site management. From initial concept to final load-out.',
                'icon_name' => 'Box',
                'order' => 2,
            ],
            [
                'title' => 'Sonic Branding',
                'description' => 'Auditory identity systems for brands and spaces. We design the sound of your environment.',
                'icon_name' => 'Activity',
                'order' => 3,
            ],
            [
                'title' => 'Mix & Mastering',
                'description' => 'High-fidelity audio post-production. Ensuring clarity and impact across all playback systems.',
                'icon_name' => 'Speaker',
                'order' => 4,
            ],
            [
                'title' => 'Artist Curation',
                'description' => 'Talent booking and musical direction. Connecting underground culture with corporate precision.',
                'icon_name' => 'Radio',
                'order' => 5,
            ],
        ];

        foreach ($services as $service) {
            Service::updateOrCreate(
                ['title' => $service['title']],
                $service
            );
        }

        $this->command->info('Services seeded successfully.');
    }
}

