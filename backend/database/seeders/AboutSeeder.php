<?php

namespace Database\Seeders;

use App\Models\AboutProfile;
use App\Models\AboutStory;
use App\Models\AboutValue;
use App\Models\TeamMember;
use App\Models\Partner;
use Illuminate\Database\Seeder;
use Database\Seeders\SeedData;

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
        AboutProfile::firstOrCreate([], SeedData::aboutProfile());

        // About Story (single record)
        AboutStory::firstOrCreate([], SeedData::aboutStory());

        // About Values (4 records)
        $values = SeedData::aboutValues();

        foreach ($values as $value) {
            AboutValue::updateOrCreate(
                ['number' => $value['number']],
                $value
            );
        }

        // Team Members (2 records)
        $teamMembers = SeedData::teamMembers();

        foreach ($teamMembers as $member) {
            TeamMember::updateOrCreate(
                ['name' => $member['name']],
                $member
            );
        }

        // Partners (8 records)
        $partners = SeedData::partners();

        foreach ($partners as $partner) {
            Partner::updateOrCreate(
                ['name' => $partner['name']],
                $partner
            );
        }

        $this->command->info('About page content seeded successfully.');
    }
}
