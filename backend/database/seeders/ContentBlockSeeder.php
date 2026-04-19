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

        try {
            foreach (SeedData::contentBlocks() as $block) {
                ContentBlock::setValue($block['group'], $block['key'], $block['value']);
            }

            $this->command->info('Content blocks seeded successfully.');
        } catch (\Exception $e) {
            // If there's a constraint violation, clear and reseed
            $this->command->warn('Constraint violation detected. Clearing existing content blocks...');
            // Use delete instead of truncate for SQLite compatibility
            ContentBlock::query()->delete();

            foreach (SeedData::contentBlocks() as $block) {
                ContentBlock::setValue($block['group'], $block['key'], $block['value']);
            }

            $this->command->info('Content blocks seeded successfully after clearing.');
        }
    }
}
