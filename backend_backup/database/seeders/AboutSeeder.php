<?php

namespace Database\Seeders;

use App\Models\AboutProfile;
use App\Models\AboutStory;
use App\Models\AboutValue;
use App\Models\TeamMember;
use App\Models\Partner;
use Illuminate\Database\Seeder;

class AboutSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * Seeds about page content from constants.tsx (ABOUT_COPY).
     */
    public function run(): void
    {
        $this->command->info('Seeding about page content...');

        // About Profile (single record)
        AboutProfile::firstOrCreate(
            [],
            [
                'headline' => "Precision at\nEvery Frequency.",
                'subheading' => "Berilio is a production house operating at the intersection of technical rigor and atmospheric design. We don't just organize events; we engineer environments.",
                'image_url' => 'https://picsum.photos/1000/600?grayscale&random=50',
            ]
        );

        // About Story (single record)
        AboutStory::firstOrCreate(
            [],
            [
                'title' => "Who\nAre\nWe.",
                'body' => "Founded in 2024, Berilio emerged from a need for production partners who understood both the corporate requirement for reliability and the cultural demand for authenticity.\n\nWe saw a gap between technical suppliers and creative agencies. One had the gear, the other had the vision. We built Berilio to embody both.\n\nOur methodology involves 'Sensory Architecture'—a planning phase where sound, light, and space are mapped with the same precision as logistics and safety.",
                'image_primary_url' => 'https://picsum.photos/800/1000?grayscale&random=51',
                'image_secondary_url' => 'https://picsum.photos/600/800?grayscale&random=92',
            ]
        );

        // About Values (4 records)
        $values = [
            [
                'title' => 'Technical Rigor',
                'description' => 'No compromise on signal flow or structural integrity. Every cable matters.',
                'icon_name' => 'Zap',
                'number' => '01',
                'order' => 0,
            ],
            [
                'title' => 'Atmospheric Design',
                'description' => 'Lighting and sound are architectural elements, not decorations.',
                'icon_name' => 'Layers',
                'number' => '02',
                'order' => 1,
            ],
            [
                'title' => 'Cultural Integrity',
                'description' => 'Respecting the roots of the sounds and scenes we amplify.',
                'icon_name' => 'Heart',
                'number' => '03',
                'order' => 2,
            ],
            [
                'title' => 'Precision',
                'description' => 'Exact execution from load-in to load-out. Zero latency.',
                'icon_name' => 'Target',
                'number' => '04',
                'order' => 3,
            ],
        ];

        foreach ($values as $value) {
            AboutValue::updateOrCreate(
                ['number' => $value['number']],
                $value
            );
        }

        // Team Members (2 records)
        $teamMembers = [
            [
                'name' => 'Oscar C',
                'role' => 'Technical Director',
                'background' => 'Sound Engineer / Producer / Logistics / DJ (Kallp)',
                'bio' => 'With over 15 years in acoustic engineering and large-scale event logistics, Oscar ensures that every sonic element is delivered with physical impact and clarity.',
                'image_url' => 'https://picsum.photos/600/800?random=20&grayscale',
                'order' => 0,
            ],
            [
                'name' => 'Oscar G',
                'role' => 'Creative Director',
                'background' => 'Music Producer / Visual Artist / Designer / DJ (Gapa)',
                'bio' => 'A multidisciplinary creative operating across visual arts and music production, Oscar defines the aesthetic language that makes a Berilio production instantly recognizable.',
                'image_url' => 'https://picsum.photos/600/800?random=21&grayscale',
                'order' => 1,
            ],
        ];

        foreach ($teamMembers as $member) {
            TeamMember::updateOrCreate(
                ['name' => $member['name']],
                $member
            );
        }

        // Partners (8 records)
        $partners = [
            ['name' => 'Red Bull Music', 'order' => 0],
            ['name' => 'Sónar Festival', 'order' => 1],
            ['name' => 'Boiler Room', 'order' => 2],
            ['name' => 'Resident Advisor', 'order' => 3],
            ['name' => 'Ableton', 'order' => 4],
            ['name' => 'Funktion-One', 'order' => 5],
            ['name' => 'Pioneer DJ', 'order' => 6],
            ['name' => 'Mutek', 'order' => 7],
        ];

        foreach ($partners as $partner) {
            Partner::updateOrCreate(
                ['name' => $partner['name']],
                $partner
            );
        }

        $this->command->info('About page content seeded successfully.');
    }
}

