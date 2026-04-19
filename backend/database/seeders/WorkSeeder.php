<?php

namespace Database\Seeders;

use App\Models\Work;
use Illuminate\Database\Seeder;
use Database\Seeders\SeedData;

class WorkSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * Seeds work/portfolio items from constants.tsx (WORK_ITEMS array).
     */
    public function run(): void
    {
        $this->command->info('Seeding works...');

        $works = SeedData::works();

        foreach ($works as $work) {
            Work::updateOrCreate(
                ['title' => $work['title']],
                $work
            );
        }

        $this->command->info('Works seeded successfully.');
    }
}
