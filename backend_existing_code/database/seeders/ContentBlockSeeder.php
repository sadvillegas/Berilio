<?php

namespace Database\Seeders;

use App\Models\ContentBlock;
use Illuminate\Database\Seeder;

class ContentBlockSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * Seeds content blocks from constants.tsx (HERO_COPY, CULTURAL_COPY, CONTACT_COPY).
     */
    public function run(): void
    {
        $this->command->info('Seeding content blocks...');

        // Hero content blocks
        ContentBlock::setValue('hero', 'headline', 'Sensory Architecture.');
        ContentBlock::setValue('hero', 'subheading', 'We engineer immersive environments at the intersection of technology and human perception.');
        ContentBlock::setValue('hero', 'primaryCta', 'Start a Project');
        ContentBlock::setValue('hero', 'secondaryCta', 'Explore the Archive');

        // Cultural content blocks
        ContentBlock::setValue('cultural', 'headline', 'Berilio Recordings');
        ContentBlock::setValue('cultural', 'subheading', 'A platform for electronic sound. Bringing forward the underground frequencies.');

        // Contact content blocks
        ContentBlock::setValue('contact', 'email', 'hello@berilio.com');
        ContentBlock::setValue('contact', 'phone', '+61 (0) 3 9123 4567');
        ContentBlock::setValue('contact', 'address', "152 Sturt Street\nSouthbank, VIC 3006\nAustralia");
        ContentBlock::setValue('contact', 'status', 'OPEN');

        $this->command->info('Content blocks seeded successfully.');
    }
}

